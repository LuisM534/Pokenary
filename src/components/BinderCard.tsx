"use client";

import { useState } from "react";
import Image from "next/image";
import type { EnrichedCard } from "@/lib/types";
import { getTypeStyle } from "@/lib/pokemon-types";
import { CardInfoDetails, CardNumberBadge } from "./CardInfoDetails";

type BinderCardProps = {
  card: EnrichedCard;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onOpenDetail: () => void;
  onFlip?: () => void;
  onRemove?: () => void;
};

export function BinderCard({
  card,
  isFavorite,
  onToggleFavorite,
  onOpenDetail,
  onFlip,
  onRemove,
}: BinderCardProps) {
  const [flipped, setFlipped] = useState(false);
  const style = getTypeStyle(card.primaryType);

  function handleFlip() {
    const next = !flipped;
    setFlipped(next);
    if (next) onFlip?.();
  }

  return (
    <li className="group perspective-[1200px]">
      <div
        className={`card-sleeve relative rounded-2xl border bg-gradient-to-br p-3 transition duration-300 group-hover:-translate-y-2 group-hover:shadow-2xl ${style.border} ${style.bg} ${style.glow}`}
      >
        <div className="card-holo pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        <div className="mb-3 flex items-center justify-between gap-2">
          <CardNumberBadge card={card} />
          <div className="flex items-center gap-1">
            {onRemove ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove();
                }}
                aria-label={`Remove ${card.name} from recently viewed`}
                className="rounded-full px-2 py-1 text-sm text-slate-500 transition hover:bg-red-950/40 hover:text-red-300"
              >
                ✕
              </button>
            ) : null}
            <button
              type="button"
              onClick={onToggleFavorite}
              aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
              className={`rounded-full px-2 py-1 text-sm transition ${
                isFavorite
                  ? "text-amber-300 hover:text-amber-200"
                  : "text-slate-500 hover:text-amber-300"
              }`}
            >
              {isFavorite ? "★" : "☆"}
            </button>
          </div>
        </div>

        <div
          className={`card-flip relative mx-auto aspect-[5/7] w-full max-w-[180px] cursor-pointer ${flipped ? "is-flipped" : ""}`}
          onClick={handleFlip}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleFlip();
            }
          }}
          role="button"
          tabIndex={0}
          aria-label={`Flip ${card.name} card`}
        >
          <div className="card-face card-face-front absolute inset-0 overflow-hidden rounded-xl border border-white/10 bg-slate-950/80 shadow-inner">
            <div className="relative h-full w-full">
              {card.images?.small ? (
                <Image
                  src={card.images.small}
                  alt={card.name}
                  fill
                  sizes="180px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-slate-500">
                  No image
                </div>
              )}
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3">
              <p className="truncate text-sm font-bold text-white">{card.name}</p>
              <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-200">
                <span>{style.emoji}</span>
                {card.primaryType}
              </p>
            </div>
          </div>

          <div className="card-face card-face-back absolute inset-0 overflow-hidden rounded-xl border border-white/10 bg-slate-950/95 p-3 shadow-inner">
            <div className="flex h-full flex-col overflow-y-auto">
              <p className="mb-2 text-xs font-bold text-slate-100">{card.name}</p>
              <CardInfoDetails
                card={card}
                compact
                loadEvolution={flipped}
              />
            </div>
          </div>
        </div>

        {card.set && (
          <p className="mt-3 truncate text-center text-[10px] text-slate-400">
            {card.set.series} · {card.set.name}
          </p>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenDetail();
          }}
          className="mt-3 w-full rounded-xl border border-slate-700/80 bg-slate-950/50 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-amber-400/40 hover:bg-slate-900"
        >
          Open detailed view
        </button>
      </div>
    </li>
  );
}
