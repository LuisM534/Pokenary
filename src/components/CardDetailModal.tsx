"use client";

import { useEffect } from "react";
import Image from "next/image";
import type { EnrichedCard } from "@/lib/types";
import { formatCardNumber } from "@/lib/card-utils";
import { getTypeStyle } from "@/lib/pokemon-types";
import { CardInfoDetails } from "./CardInfoDetails";

type CardDetailModalProps = {
  card: EnrichedCard | null;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: () => void;
};

export function CardDetailModal({
  card,
  isFavorite,
  onClose,
  onToggleFavorite,
}: CardDetailModalProps) {
  if (!card) return null;

  return (
    <CardDetailModalContent
      key={card.id}
      card={card}
      isFavorite={isFavorite}
      onClose={onClose}
      onToggleFavorite={onToggleFavorite}
    />
  );
}

function CardDetailModalContent({
  card,
  isFavorite,
  onClose,
  onToggleFavorite,
}: {
  card: EnrichedCard;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: () => void;
}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const style = getTypeStyle(card.primaryType);
  const imageSrc = card.images?.large ?? card.images?.small;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className={`relative max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-3xl border bg-gradient-to-br p-6 shadow-2xl ${style.border} ${style.bg}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
              Detailed Card View
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-50">{card.name}</h2>
            <p className={`mt-1 text-sm ${style.accent}`}>
              {style.emoji} {card.primaryType} · {formatCardNumber(card)}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onToggleFavorite}
              className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                isFavorite
                  ? "border-amber-400/50 bg-amber-400/10 text-amber-200"
                  : "border-slate-700 bg-slate-950/50 text-slate-200 hover:border-amber-400/40"
              }`}
            >
              {isFavorite ? "★ Favorited" : "☆ Add favorite"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 bg-slate-950/50 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-900"
            >
              Close
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
          <div className="card-sleeve rounded-2xl border border-white/10 bg-slate-950/50 p-4">
            <div className="relative mx-auto aspect-[5/7] w-full max-w-[260px] overflow-hidden rounded-xl">
              {imageSrc ? (
                <Image
                  src={imageSrc}
                  alt={card.name}
                  fill
                  sizes="260px"
                  className="object-cover"
                  priority
                />
              ) : null}
            </div>
            {card.set && (
              <p className="mt-4 text-center text-xs text-slate-400">
                {card.set.series} — {card.set.name}
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-800/80 bg-slate-950/40 p-4">
            <CardInfoDetails card={card} />
          </div>
        </div>
      </div>
    </div>
  );
}
