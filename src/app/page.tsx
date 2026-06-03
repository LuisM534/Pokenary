"use client";

import { useCallback, useMemo, useState } from "react";
import { BinderHeader } from "@/components/BinderHeader";
import { BinderFilters } from "@/components/BinderFilters";
import { CollectionStats } from "@/components/CollectionStats";
import { RecentlyViewedStrip } from "@/components/RecentlyViewedStrip";
import { BinderGrid } from "@/components/BinderGrid";
import { CardDetailModal } from "@/components/CardDetailModal";
import { useCollectionStorage } from "@/hooks/useCollectionStorage";
import {
  enrichCard,
  sortCards,
} from "@/lib/card-utils";
import type {
  BinderView,
  Card,
  EnrichedCard,
  PokemonDetails,
  SortOption,
} from "@/lib/types";

const PAGE_SIZE = 40;

export default function Home() {
  const [query, setQuery] = useState("");
  const [cards, setCards] = useState<EnrichedCard[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSearchedQuery, setLastSearchedQuery] = useState<string | null>(
    null,
  );
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [activeView, setActiveView] = useState<BinderView>("binder");
  const [sortBy, setSortBy] = useState<SortOption>("name");
  const [detailCard, setDetailCard] = useState<EnrichedCard | null>(null);

  const {
    ready,
    favorites,
    recent,
    viewedIds,
    isFavorite,
    toggleFavorite,
    markViewed,
    removeRecent,
    clearRecent,
    favoriteCount,
    viewedCount,
  } = useCollectionStorage();

  const enrichCards = useCallback(async (rawCards: Card[]) => {
    const slugs = [...new Set(rawCards.map((c) => enrichCard(c).speciesSlug))];
    const detailsMap = new Map<string, PokemonDetails>();

    await Promise.all(
      slugs.map(async (slug) => {
        try {
          const res = await fetch(`/api/pokemon/${encodeURIComponent(slug)}`);
          if (!res.ok) return;
          const json = (await res.json()) as PokemonDetails;
          detailsMap.set(slug, json);
        } catch {
          // Ignore enrichment failures for individual species.
        }
      }),
    );

    return rawCards.map((card) => {
      const base = enrichCard(card);
      return enrichCard(card, detailsMap.get(base.speciesSlug));
    });
  }, []);

  async function searchCards(nextQuery: string, pageToLoad: number) {
    const trimmed = nextQuery.trim();
    if (!trimmed) return;

    setLastSearchedQuery(trimmed);
    setError(null);
    setIsLoading(true);
    setActiveView("binder");

    try {
      const params = new URLSearchParams({
        q: trimmed,
        page: String(pageToLoad),
      });
      const res = await fetch(`/api/cards?${params.toString()}`);
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || "Failed to search cards");
      }

      const data = (json.data ?? []) as Card[];
      const enriched = await enrichCards(data);
      setCards(enriched);
      setPage(pageToLoad);
      setTotalCount(
        typeof json.totalCount === "number" ? json.totalCount : data.length,
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong";
      setError(message);
      setCards([]);
    } finally {
      setIsLoading(false);
    }
  }

  const favoriteCards = useMemo(() => {
    if (!ready) return [];
    return favorites.map((stored) => enrichCard(stored));
  }, [favorites, ready]);

  const recentCards = useMemo(() => {
    if (!ready) return [];
    return recent.map((stored) => enrichCard(stored));
  }, [recent, ready]);

  const displayedCards = useMemo(() => {
    const source =
      activeView === "favorites"
        ? favoriteCards
        : activeView === "recent"
          ? recentCards
          : cards;

    return sortCards(source, sortBy);
  }, [activeView, cards, favoriteCards, recentCards, sortBy]);

  const viewedInResults = useMemo(() => {
    const ids = new Set(displayedCards.map((c) => c.id));
    return viewedIds.filter((id) => ids.has(id)).length;
  }, [displayedCards, viewedIds]);

  const isTimeoutError = (error ?? "").toLowerCase().includes("timed out");

  function handleViewCard(card: EnrichedCard) {
    markViewed(card);
  }

  function handleOpenDetail(card: EnrichedCard) {
    markViewed(card);
    setDetailCard(card);
  }

  return (
    <div className="binder-shell text-slate-100">
      <main className="mx-auto flex min-h-screen max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8">
        <BinderHeader
          query={query}
          onQueryChange={setQuery}
          onSearch={() => {
            setPage(1);
            setTotalCount(0);
            searchCards(query, 1);
          }}
          isLoading={isLoading}
          activeView={activeView}
          onViewChange={setActiveView}
          favoriteCount={favoriteCount}
        />

        <CollectionStats
          displayedCount={displayedCards.length}
          totalCount={activeView === "binder" ? totalCount : displayedCards.length}
          viewedCount={activeView === "binder" ? viewedInResults : viewedCount}
          favoriteCount={favoriteCount}
        />

        {(activeView === "binder" && cards.length > 0) ||
        activeView === "favorites" ||
        activeView === "recent" ? (
          <BinderFilters sortBy={sortBy} onSortChange={setSortBy} />
        ) : null}

        {activeView === "binder" && recentCards.length > 0 && (
          <RecentlyViewedStrip
            cards={recentCards}
            onSelect={(card) => handleOpenDetail(card)}
            onClear={clearRecent}
          />
        )}

        {error && (
          <div className="binder-panel space-y-2 p-4">
            <p className="rounded-xl border border-red-500/40 bg-red-950/30 px-3 py-2 text-sm text-red-100">
              {error}
            </p>
            {isTimeoutError && lastSearchedQuery && (
              <button
                type="button"
                disabled={isLoading}
                onClick={() => searchCards(lastSearchedQuery, page)}
                className="rounded-xl border border-slate-700 bg-slate-900/60 px-4 py-2 text-sm font-semibold text-slate-100 hover:bg-slate-800"
              >
                Try again
              </button>
            )}
          </div>
        )}

        {isLoading ? (
          <div className="binder-page flex min-h-[320px] items-center justify-center p-10">
            <p className="animate-pulse text-sm text-slate-400">
              Flipping through the binder pages…
            </p>
          </div>
        ) : (
          <BinderGrid
            cards={displayedCards}
            isFavorite={isFavorite}
            onToggleFavorite={(card) => toggleFavorite(card)}
            onOpenDetail={handleOpenDetail}
            onViewCard={handleViewCard}
            onRemoveCard={
              activeView === "recent"
                ? (card) => removeRecent(card.id)
                : undefined
            }
            onClearAll={activeView === "recent" ? clearRecent : undefined}
            clearAllLabel="Clear all"
            emptyMessage={
              activeView === "favorites"
                ? "No favorites yet"
                : activeView === "recent"
                  ? "No recently viewed cards"
                  : lastSearchedQuery
                    ? "No cards found for this search"
                    : "Your binder is waiting"
            }
            emptyHint={
              activeView === "favorites"
                ? "Tap the star on any card to save it to your personal collection."
                : activeView === "recent"
                  ? "Open or flip cards to build your recent history."
                  : lastSearchedQuery
                    ? "Try a different Pokémon name or search term."
                    : "Search for a Pokémon name to start filling your collector's album."
            }
          />
        )}

        {activeView === "binder" &&
          lastSearchedQuery &&
          !error &&
          totalCount > PAGE_SIZE && (
            <div className="flex flex-wrap items-center justify-center gap-2 pb-8">
              {Array.from(
                { length: Math.ceil(totalCount / PAGE_SIZE) },
                (_, idx) => idx + 1,
              ).map((p) => (
                <button
                  key={p}
                  type="button"
                  disabled={isLoading}
                  onClick={() => searchCards(lastSearchedQuery, p)}
                  className={`rounded-lg border px-3 py-1 text-sm font-semibold transition ${
                    p === page
                      ? "border-amber-400/50 bg-amber-400/15 text-amber-200"
                      : "border-slate-800 bg-slate-900/40 text-slate-200 hover:bg-slate-800"
                  }`}
                  aria-current={p === page ? "page" : undefined}
                >
                  Page {p}
                </button>
              ))}
            </div>
          )}
      </main>

      <CardDetailModal
        card={detailCard}
        isFavorite={detailCard ? isFavorite(detailCard.id) : false}
        onClose={() => setDetailCard(null)}
        onToggleFavorite={() => {
          if (detailCard) toggleFavorite(detailCard);
        }}
      />
    </div>
  );
}
