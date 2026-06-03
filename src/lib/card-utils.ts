import type { Card, EnrichedCard, PokemonDetails, SortOption } from "./types";
import { generationFromDex, normalizeType } from "./pokemon-types";

export function parseSearchTerms(query: string): string[] {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const hasComma = trimmed.includes(",");
  const hasAnd = /\sand\s/i.test(trimmed);

  const parts =
    hasComma || hasAnd
      ? trimmed.split(/\s*,\s*|\s+and\s+/i)
      : trimmed.split(/\s+/);

  const terms = parts.map((part) => part.trim()).filter(Boolean);
  return [...new Set(terms)];
}

export function extractSpeciesSlug(cardName: string) {
  let name = cardName.replace(/\([^)]*\)/g, "").trim();
  const trainerMatch = name.match(/(?:^|[\u2019']s\s+)(.+)$/i);
  if (trainerMatch) name = trainerMatch[1];

  name = name
    .replace(
      /\s+(ex|EX|GX|VMAX|VSTAR|V-UNION|V|BREAK|Prime|Radiant|LV\.?\s*X|\u2606|\u2605|◆|δ|☆|-EX|-GX).*$/i,
      "",
    )
    .replace(/\s+[A-Z]\s+LV\.?\s*X$/i, "")
    .trim();

  return name
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function enrichCard(card: Card, details?: PokemonDetails): EnrichedCard {
  const primaryType = card.types?.[0]
    ? normalizeType(card.types[0])
    : details?.types[0]
      ? normalizeType(details.types[0])
      : "Normal";

  const dexNumber =
    card.nationalPokedexNumbers?.[0]?.nationalPokedexNumber ?? details?.id;
  const statTotal = details?.stats?.reduce((sum, s) => sum + s.value, 0);

  return {
    ...card,
    speciesSlug: extractSpeciesSlug(card.name),
    primaryType,
    dexNumber,
    generation: details?.generation ?? generationFromDex(dexNumber),
    statTotal,
  };
}

function parseCardNumberForSort(number?: string) {
  if (!number) return Number.MAX_SAFE_INTEGER;
  const match = number.match(/\d+/);
  return match ? Number.parseInt(match[0], 10) : Number.MAX_SAFE_INTEGER;
}

function parseHpForSort(hp?: string) {
  if (!hp) return 0;
  const match = hp.match(/\d+/);
  return match ? Number.parseInt(match[0], 10) : 0;
}

export function sortCards(cards: EnrichedCard[], sortOption: SortOption) {
  const sorted = [...cards];
  sorted.sort((a, b) => {
    switch (sortOption) {
      case "number": {
        const diff =
          parseCardNumberForSort(a.number) - parseCardNumberForSort(b.number);
        return diff !== 0 ? diff : a.name.localeCompare(b.name);
      }
      case "hp": {
        const diff = parseHpForSort(b.hp) - parseHpForSort(a.hp);
        return diff !== 0 ? diff : a.name.localeCompare(b.name);
      }
      case "name":
      default:
        return a.name.localeCompare(b.name);
    }
  });
  return sorted;
}

export function formatDexNumber(dex?: number) {
  if (!dex) return "???";
  return "#" + String(dex).padStart(3, "0");
}

export function formatCardNumber(
  card: Pick<Card, "number"> & { set?: { printedTotal?: number } },
) {
  if (!card.number) return "???";
  if (card.set?.printedTotal) {
    return card.number + "/" + String(card.set.printedTotal);
  }
  return "#" + card.number;
}
