type CollectionStatsProps = {
  displayedCount: number;
  totalCount: number;
  viewedCount: number;
  favoriteCount: number;
};

export function CollectionStats({
  displayedCount,
  totalCount,
  viewedCount,
  favoriteCount,
}: CollectionStatsProps) {
  const viewedProgress =
    totalCount > 0 ? Math.round((viewedCount / totalCount) * 100) : 0;

  return (
    <div className="binder-panel grid gap-4 p-4 sm:grid-cols-3">
      <StatBlock
        label="In binder"
        value={`${displayedCount}${totalCount ? ` / ${totalCount}` : ""}`}
        hint="Cards on this page"
      />
      <StatBlock
        label="Viewed"
        value={String(viewedCount)}
        hint={`${viewedProgress}% of current results explored`}
        progress={viewedProgress}
      />
      <StatBlock
        label="Favorites"
        value={String(favoriteCount)}
        hint="Saved to your personal collection"
      />
    </div>
  );
}

function StatBlock({
  label,
  value,
  hint,
  progress,
}: {
  label: string;
  value: string;
  hint: string;
  progress?: number;
}) {
  return (
    <div className="rounded-xl border border-slate-800/80 bg-slate-950/40 px-4 py-3">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p className="mt-1 text-2xl font-bold text-slate-50">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{hint}</p>
      {typeof progress === "number" && (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-500"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
      )}
    </div>
  );
}
