"use client";

import type { EnrichedCard } from "@/lib/types";
import { BinderCard } from "./BinderCard";

type BinderGridProps = {
  cards: EnrichedCard[];
  isFavorite: (id: string) => boolean;
  onToggleFavorite: (card: EnrichedCard) => void;
  onOpenDetail: (card: EnrichedCard) => void;
  onViewCard: (card: EnrichedCard) => void;
  onRemoveCard?: (card: EnrichedCard) => void;
  onClearAll?: () => void;
  clearAllLabel?: string;
  emptyMessage: string;
  emptyHint: string;
};

export function BinderGrid({
  cards,
  isFavorite,
  onToggleFavorite,
  onOpenDetail,
  onViewCard,
  onRemoveCard,
  onClearAll,
  clearAllLabel = "Clear",
  emptyMessage,
  emptyHint,
}: BinderGridProps) {
  if (cards.length === 0) {
    return (
      <div className="binder-page flex min-h-[320px] flex-col items-center justify-center gap-3 p-10 text-center">
        <p className="text-4xl">📖</p>
        <p className="text-lg font-semibold text-slate-200">{emptyMessage}</p>
        <p className="max-w-md text-sm text-slate-400">{emptyHint}</p>
      </div>
    );
  }

  return (
    <div className="binder-page p-4 sm:p-6">
      {onClearAll && cards.length > 0 ? (
        <div className="mb-4 flex items-center justify-end">
          <button
            type="button"
            onClick={onClearAll}
            className="rounded-lg border border-slate-700/80 bg-slate-900/50 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-red-500/40 hover:bg-red-950/30 hover:text-red-200"
          >
            {clearAllLabel}
          </button>
        </div>
      ) : null}
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {cards.map((card) => (
          <BinderCard
            key={card.id}
            card={card}
            isFavorite={isFavorite(card.id)}
            onToggleFavorite={() => onToggleFavorite(card)}
            onOpenDetail={() => onOpenDetail(card)}
            onFlip={() => onViewCard(card)}
            onRemove={
              onRemoveCard ? () => onRemoveCard(card) : undefined
            }
          />
        ))}
      </ul>
    </div>
  );
}
