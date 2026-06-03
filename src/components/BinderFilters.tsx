"use client";

import type { SortOption } from "@/lib/types";

type BinderFiltersProps = {
  sortBy: SortOption;
  onSortChange: (value: SortOption) => void;
};

export function BinderFilters({ sortBy, onSortChange }: BinderFiltersProps) {
  return (
    <div className="binder-panel flex flex-wrap items-end gap-3 p-4">
      <label className="min-w-[180px] max-w-xs flex-1 text-xs font-medium text-slate-300">
        Sort by
        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value as SortOption)}
          className="mt-1 w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-3 py-2 text-sm text-slate-100 outline-none focus:border-amber-400/50"
        >
          <option value="name">Name</option>
          <option value="number">Card #</option>
          <option value="hp">HP total</option>
        </select>
      </label>
    </div>
  );
}
