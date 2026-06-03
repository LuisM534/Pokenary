"use client";

import { useEffect, useState } from "react";
import type { EnrichedCard } from "@/lib/types";
import { formatCardNumber } from "@/lib/card-utils";
import { getTypeStyle } from "@/lib/pokemon-types";

type CardInfoDetailsProps = {
  card: EnrichedCard;
  compact?: boolean;
  loadEvolution?: boolean;
};

async function fetchEvolutionNames(speciesSlug: string) {
  try {
    const res = await fetch(`/api/pokemon/${encodeURIComponent(speciesSlug)}`);
    if (!res.ok) return [];
    const json = (await res.json()) as {
      evolutions?: { name: string }[];
    };
    return (json.evolutions ?? []).map((evo) => evo.name);
  } catch {
    return [];
  }
}

export function CardInfoDetails({
  card,
  compact = false,
  loadEvolution = true,
}: CardInfoDetailsProps) {
  const [evolutionNames, setEvolutionNames] = useState<string[]>([]);
  const textSize = compact ? "text-[11px]" : "text-sm";
  const headingSize = compact
    ? "mb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400"
    : "mb-2 text-xs font-semibold uppercase tracking-[0.15em] text-slate-500";

  const cardAbilities = card.abilities ?? [];
  const attacks = card.attacks ?? [];
  const typesLabel =
    card.types && card.types.length > 0
      ? card.types.join(", ")
      : card.primaryType;

  useEffect(() => {
    if (!loadEvolution) return;
    let cancelled = false;
    fetchEvolutionNames(card.speciesSlug).then((names) => {
      if (!cancelled) setEvolutionNames(names);
    });
    return () => {
      cancelled = true;
    };
  }, [card.speciesSlug, loadEvolution]);

  return (
    <div className={`flex flex-col gap-3 ${textSize}`}>
      <section>
        <p className={headingSize}>Card info</p>
        <div className="space-y-1 text-slate-300">
          <InfoLine label="Type" value={typesLabel} />
          <InfoLine label="HP" value={card.hp ?? "N/A"} />
          <InfoLine label="Number" value={formatCardNumber(card)} />
        </div>
      </section>

      {(cardAbilities.length > 0 || attacks.length > 0) && (
        <section>
          <p className={headingSize}>Abilities</p>
          <div className="space-y-2 text-slate-300">
            {cardAbilities.map((ability) => (
              <div key={ability.name}>
                <p className="font-semibold text-slate-100">{ability.name}</p>
                {ability.text ? (
                  <p className="mt-0.5 text-slate-400">{ability.text}</p>
                ) : null}
              </div>
            ))}
            {attacks.map((attack) => (
              <div key={attack.name}>
                <p className="font-semibold text-slate-100">
                  {attack.name}
                  {attack.damage ? ` · ${attack.damage}` : ""}
                </p>
                {attack.text ? (
                  <p className="mt-0.5 text-slate-400">{attack.text}</p>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      )}

      {evolutionNames.length > 1 && (
        <section>
          <p className={headingSize}>Evolution line</p>
          <div className="flex flex-wrap items-center gap-1 text-slate-200">
            {evolutionNames.map((name, index) => (
              <span key={name + index} className="flex items-center gap-1">
                <span className="capitalize">{name}</span>
                {index < evolutionNames.length - 1 ? (
                  <span className="text-slate-500">→</span>
                ) : null}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function InfoLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-slate-400">{label}</span>
      <span className="text-right capitalize text-slate-100">{value}</span>
    </div>
  );
}

export function CardNumberBadge({ card }: { card: EnrichedCard }) {
  const style = getTypeStyle(card.primaryType);
  return (
    <span className={`text-xs font-bold ${style.accent}`}>
      {formatCardNumber(card)}
    </span>
  );
}
