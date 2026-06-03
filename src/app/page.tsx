"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

type Card = {
  id: string;
  name: string;
  supertype?: string;
  subtypes?: string[];
  types?: string[];
  images?: {
    small?: string;
    large?: string;
  };
  set?: {
    name?: string;
    series?: string;
  };
};

function normalizeType(type: string) {
  const t = type.trim().toLowerCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
}

const typeIconByName: Record<string, { emoji: string; ring: string }> = {
  Dragon: { emoji: "🐉", ring: "ring-indigo-500/30" },
  Fire: { emoji: "🔥", ring: "ring-orange-500/30" },
  Water: { emoji: "💧", ring: "ring-sky-500/30" },
  Grass: { emoji: "🌿", ring: "ring-emerald-500/30" },
  Electric: { emoji: "⚡", ring: "ring-yellow-500/30" },
  Psychic: { emoji: "🔮", ring: "ring-fuchsia-500/30" },
  Fighting: { emoji: "🥊", ring: "ring-red-500/30" },
  Dark: { emoji: "🌑", ring: "ring-slate-500/30" },
  Fairy: { emoji: "✨", ring: "ring-pink-500/30" },
  Rock: { emoji: "🪨", ring: "ring-amber-500/30" },
  Ground: { emoji: "⛰️", ring: "ring-yellow-600/30" },
  Flying: { emoji: "🕊️", ring: "ring-cyan-500/30" },
  Poison: { emoji: "☠️", ring: "ring-purple-500/30" },
  Ice: { emoji: "❄️", ring: "ring-blue-300/40" },
  Bug: { emoji: "🐛", ring: "ring-lime-500/30" },
  Steel: { emoji: "⚙️", ring: "ring-stone-500/30" },
  Ghost: { emoji: "👻", ring: "ring-violet-500/30" },
  Normal: { emoji: "👤", ring: "ring-neutral-500/30" },
  Colorless: { emoji: "⚪", ring: "ring-neutral-500/30" },
};

export default function Home() {
  const [query, setQuery] = useState("");
  const [cards, setCards] = useState<Card[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSearchedQuery, setLastSearchedQuery] = useState<string | null>(
    null,
  );
  const PAGE_SIZE = 40;

  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [zoomCardName, setZoomCardName] = useState<string | null>(null);
  const [zoomImageSrc, setZoomImageSrc] = useState<string | null>(null);

  async function searchCards(nextQuery: string, pageToLoad: number) {
    const trimmed = nextQuery.trim();
    if (!trimmed) return;

    setLastSearchedQuery(trimmed);
    setError(null);
    setIsLoading(true);
    setCards([]);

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
      const upstreamTotal =
        typeof json.totalCount === "number" ? json.totalCount : data.length;
      setCards(data);
      setPage(pageToLoad);
      setTotalCount(upstreamTotal);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setTotalCount(0);
    await searchCards(query, 1);
  }

  const isTimeoutError = (error ?? "").toLowerCase().includes("timed out");

  function openZoom(card: Card) {
    const src = card.images?.large ?? card.images?.small;
    if (!src) return;
    setZoomCardName(card.name);
    setZoomImageSrc(src);
  }

  function closeZoom() {
    setZoomImageSrc(null);
    setZoomCardName(null);
  }

  useEffect(() => {
    if (!zoomImageSrc) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeZoom();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomImageSrc]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-8 px-4 py-10 sm:px-8">
        <header className="space-y-2">
          <p className="text-sm font-semibold tracking-wide text-emerald-400">
            Pokénary
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Search Pokémon cards by name.
          </h1>
          <p className="max-w-xl text-sm text-slate-300">
            Type a Pokémon name and we&apos;ll show every card that matches
            it.
          </p>
        </header>

        <form
          onSubmit={handleSearch}
          className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 shadow-lg shadow-slate-950/40 sm:flex-row sm:items-center"
        >
          <label className="flex-1 text-sm font-medium text-slate-200">
            Pokémon name
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Garchomp, Umbreon, etc."
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm outline-none ring-emerald-500/60 placeholder:text-slate-500 focus:border-emerald-500 focus:ring-2"
            />
          </label>
          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            className="mt-1 inline-flex items-center justify-center rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 shadow-md shadow-emerald-500/40 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-300 sm:mt-6 sm:self-end"
          >
            {isLoading ? "Searching..." : "Search"}
          </button>
        </form>

        <p className="text-xs text-slate-400">
          Note: If the first search times out, click <span className="font-medium">Try again</span>.
        </p>

        <section className="flex-1 space-y-4">
          {error && (
            <div className="space-y-2">
              <p className="rounded-xl border border-red-500/40 bg-red-950/30 px-3 py-2 text-sm text-red-100">
                {error}
              </p>

              {isTimeoutError && lastSearchedQuery && (
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => searchCards(lastSearchedQuery, page)}
                  className="inline-flex items-center justify-center rounded-xl bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-50 shadow-sm shadow-slate-950/30 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? "Searching..." : "Try again"}
                </button>
              )}
            </div>
          )}

          {!error && !isLoading && cards.length === 0 && query.trim() && (
            <p className="text-sm text-slate-400">
              No cards found for <span className="font-medium">“{query}”</span>.
            </p>
          )}

          {cards.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-wide text-slate-400">
                Results{" "}
                {totalCount > 0
                  ? `(${cards.length} of ${totalCount})`
                  : `(${cards.length})`}
              </p>
              <ul className="grid gap-8 sm:grid-cols-3">
                    {cards.map((card) => {
                  const primaryType = card.types?.[0];
                  const t = primaryType ? normalizeType(primaryType) : "";
                  const meta = t ? typeIconByName[t] : undefined;

                  const zoomSrc = card.images?.large ?? card.images?.small;
                  return (
                    <li
                      key={card.id}
                      className="flex gap-8 overflow-visible rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-4 text-sm shadow-sm shadow-slate-950/40"
                    >
                      <div
                        role={zoomSrc ? "button" : undefined}
                        tabIndex={zoomSrc ? 0 : -1}
                        onClick={() => openZoom(card)}
                        onKeyDown={(e) => {
                          if (!zoomSrc) return;
                          if (e.key === "Enter" || e.key === " ") openZoom(card);
                        }}
                        className={`relative h-[210px] w-[150px] shrink-0 overflow-hidden rounded-md border border-slate-800 bg-slate-950/40 ${
                          zoomSrc ? "cursor-zoom-in hover:brightness-110 transition" : ""
                        }`}
                        aria-label={zoomSrc ? `Zoom ${card.name}` : undefined}
                      >
                        {card.images?.small ? (
                          <Image
                            src={card.images.small}
                            alt={card.name}
                            fill
                            sizes="150px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="h-full w-full" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start gap-2">
                          {primaryType && (
                            <span
                              className={`mt-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/60 text-base ring-1 ${
                                meta?.ring ?? "ring-slate-400/30"
                              }`}
                              aria-label={`Type: ${t}`}
                              title={t}
                            >
                              {meta?.emoji ?? "🏷️"}
                            </span>
                          )}

                          <p className="break-words text-base leading-snug font-semibold text-slate-50">
                            {card.name}
                          </p>
                        </div>

                        <p className="mt-1 text-xs text-slate-300">
                          {card.supertype}
                          {card.subtypes && card.subtypes.length > 0 && (
                            <> • {card.subtypes.join(", ")}</>
                          )}
                        </p>

                        {card.set && (
                          <p className="mt-1 text-[11px] text-slate-400">
                            {card.set.series} — {card.set.name}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                    })}
              </ul>

              {lastSearchedQuery && !error && totalCount > PAGE_SIZE && (
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  {Array.from(
                    { length: Math.ceil(totalCount / PAGE_SIZE) },
                    (_, idx) => idx + 1,
                  ).map((p) => (
                    <button
                      key={p}
                      type="button"
                      disabled={isLoading}
                      onClick={() => {
                        if (p === page) return;
                        searchCards(lastSearchedQuery, p);
                      }}
                      className={`rounded-lg border px-3 py-1 text-sm font-semibold transition ${
                        p === page
                          ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-200"
                          : "border-slate-800 bg-slate-900/40 text-slate-200 hover:bg-slate-800"
                      }`}
                      aria-current={p === page ? "page" : undefined}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      {zoomImageSrc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={closeZoom}
        >
          <div
            className="relative w-full max-w-4xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeZoom}
              className="absolute right-0 top-0 z-10 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm font-semibold text-slate-100 shadow-sm shadow-slate-950/40 transition hover:bg-slate-900"
            >
              Close
            </button>

            <div className="relative mt-10 h-[70vh] w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950/40">
              <Image
                src={zoomImageSrc}
                alt={zoomCardName ?? "Card"}
                fill
                sizes="(max-width: 768px) 100vw, 1600px"
                className="object-contain"
                priority
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

