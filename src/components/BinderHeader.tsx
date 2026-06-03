"use client";

import type { BinderView } from "@/lib/types";

type BinderHeaderProps = {
  query: string;
  onQueryChange: (value: string) => void;
  onSearch: () => void;
  isLoading: boolean;
  activeView: BinderView;
  onViewChange: (view: BinderView) => void;
  favoriteCount: number;
};

export function BinderHeader({
  query,
  onQueryChange,
  onSearch,
  isLoading,
  activeView,
  onViewChange,
  favoriteCount,
}: BinderHeaderProps) {
  return (
    <header className="binder-panel space-y-6 p-6 sm:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-400/90">
            Collector&apos;s Album
          </p>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
            Pokémon Collection
          </h1>
          <p className="max-w-xl text-sm text-slate-400">
            Browse your binder, flip cards for details, and search multiple
            Pokémon at once using commas, &quot;and&quot;, or spaces.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ["binder", "Binder"],
              ["favorites", `Favorites (${favoriteCount})`],
              ["recent", "Recently Viewed"],
            ] as const
          ).map(([view, label]) => (
            <button
              key={view}
              type="button"
              onClick={() => onViewChange(view)}
              className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wide transition ${
                activeView === view
                  ? "border-amber-400/50 bg-amber-400/10 text-amber-200"
                  : "border-slate-700/80 bg-slate-900/50 text-slate-300 hover:border-slate-600 hover:bg-slate-800/60"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSearch();
        }}
        className="flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <label className="flex-1">
          <span className="sr-only">Search Pokémon cards</span>
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search… e.g. Charizard, Pikachu and Eevee or Umbreon Garchomp"
            className="w-full rounded-2xl border border-slate-700/80 bg-slate-950/70 px-4 py-3 text-sm text-slate-100 outline-none ring-amber-400/40 placeholder:text-slate-500 focus:border-amber-400/50 focus:ring-2"
          />
        </label>
        <button
          type="submit"
          disabled={isLoading || !query.trim()}
          className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:from-amber-400 hover:to-amber-300 disabled:cursor-not-allowed disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-400"
        >
          {isLoading ? "Searching…" : "Search Binder"}
        </button>
      </form>
    </header>
  );
}
