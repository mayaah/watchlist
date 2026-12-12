/** Required wherever we show TMDB's streaming data, which comes from JustWatch. */
export default function JustWatchCredit() {
  return (
    <span className="flex min-h-7 items-center gap-1.5 text-xs text-muted">
      Streaming data from
      <span className="rounded bg-ink px-1.5 py-0.5 text-[11px] font-bold text-paper">JustWatch</span>
    </span>
  );
}
