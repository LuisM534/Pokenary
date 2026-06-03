import { NextResponse } from "next/server";
import { generationFromDex } from "@/lib/pokemon-types";

const POKEAPI_BASE = "https://pokeapi.co/api/v2";

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { next: { revalidate: 60 * 60 * 24 } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

type PokeApiPokemon = {
  id: number;
  name: string;
  height: number;
  weight: number;
  stats: { stat: { name: string }; base_stat: number }[];
  abilities: { ability: { name: string }; is_hidden: boolean }[];
  types: { type: { name: string } }[];
  species: { url: string };
};

type PokeApiSpecies = {
  flavor_text_entries: { flavor_text: string; language: { name: string } }[];
  evolution_chain: { url: string };
};

type PokeApiEvolutionChain = {
  chain: {
    species: { name: string; url: string };
    evolves_to: PokeApiEvolutionChain["chain"][];
  };
};

function flattenEvolutions(
  node: PokeApiEvolutionChain["chain"],
  acc: { name: string; id: number }[] = [],
) {
  const idMatch = node.species.url.match(/\/pokemon\/(\d+)\//);
  const id = idMatch ? Number.parseInt(idMatch[1], 10) : 0;
  acc.push({ name: node.species.name, id });
  for (const child of node.evolves_to) {
    flattenEvolutions(child, acc);
  }
  return acc;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ name: string }> },
) {
  const { name } = await context.params;
  const slug = decodeURIComponent(name).toLowerCase();

  if (!slug) {
    return NextResponse.json({ error: "Missing Pokémon name" }, { status: 400 });
  }

  const pokemon = await fetchJson<PokeApiPokemon>(
    `${POKEAPI_BASE}/pokemon/${slug}`,
  );

  if (!pokemon) {
    return NextResponse.json({ error: "Pokémon not found" }, { status: 404 });
  }

  const species = await fetchJson<PokeApiSpecies>(pokemon.species.url);
  let evolutions: { name: string; id: number }[] = [];

  if (species?.evolution_chain.url) {
    const chain = await fetchJson<PokeApiEvolutionChain>(
      species.evolution_chain.url,
    );
    if (chain) {
      evolutions = flattenEvolutions(chain.chain);
    }
  }

  const flavorText =
    species?.flavor_text_entries
      .find((entry) => entry.language.name === "en")
      ?.flavor_text.replace(/\f|\n/g, " ")
      .replace(/\s+/g, " ")
      .trim() ?? undefined;

  return NextResponse.json({
    id: pokemon.id,
    name: pokemon.name,
    height: pokemon.height,
    weight: pokemon.weight,
    stats: pokemon.stats.map((s) => ({
      name: s.stat.name.replace("-", " "),
      value: s.base_stat,
    })),
    abilities: pokemon.abilities.map((a) => ({
      name: a.ability.name.replace("-", " "),
      isHidden: a.is_hidden,
    })),
    types: pokemon.types.map((t) => t.type.name),
    flavorText,
    evolutions,
    generation: generationFromDex(pokemon.id) ?? 1,
  });
}
