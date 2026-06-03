"use client";

import Image from "next/image";
import type { EnrichedCard } from "@/lib/types";
import { formatCardNumber } from "@/lib/card-utils";
import { getTypeStyle } from "@/lib/pokemon-types";

type RecentlyViewedStripProps = {
  cards: EnrichedCard[];
  onSelect: (card: EnrichedCard) => void;
  onClear: () => void;
};

export function RecentlyViewedStrip({
  cards,
  onSelect,
  onClear,
}: RecentlyViewedStripProps) {
  if (cards.length === 0) return null;

  return (
    <section className="binder-panel space-y-3 p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
          Recently Viewed
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">{cards.length} cards</span>
          <button
            type="button"
            onClick={onClear}
            className="rounded-lg border border-slate-700/80 bg-slate-900/50 px-2.5 py-1 text-[11px] font-semibold text-slate-300 transition hover:border-red-500/40 hover:bg-red-950/30 hover:text-red-200"
          >
            Clear
          </button>
        </div>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-1">
        {cards.map((card) => {
          const style = getTypeStyle(card.primaryType);
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onSelect(card)}
              className={`card-sleeve shrink-0 rounded-xl border p-2 transition hover:-translate-y-1 ${style.border}`}
            >
              <div className="relative h-24 w-[68px] overflow-hidden rounded-lg bg-slate-950/60">
                {card.images?.small ? (
                  <Image
                    src={card.images.small}
                    alt={card.name}
                    fill
                    sizes="68px"
                    className="object-cover"
                  />
                ) : null}
              </div>
              <p className="mt-2 max-w-[68px] truncate text-[10px] font-medium text-slate-200">
                {card.name}
              </p>
              <p className="text-[10px] text-slate-500">
                {formatCardNumber(card)}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
