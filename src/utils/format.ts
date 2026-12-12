/** 119 -> "1h 59m", 45 -> "45m", 120 -> "2h"; undefined when unknown. */
export function formatRuntime(minutes: number | undefined): string | undefined {
  if (minutes === undefined || !Number.isFinite(minutes) || minutes <= 0) return undefined;
  const total = Math.round(minutes);
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  if (hours === 0) return `${mins}m`;
  return mins === 0 ? `${hours}h` : `${hours}h ${mins}m`;
}

/**
 * A watched timestamp (milliseconds) as "Fri 11 Dec", or "Sat 15 Apr 2023"
 * when it isn't this year (otherwise the year would be ambiguous).
 */
export function formatWatchedDay(timestamp: number, now: number = Date.now()): string {
  const date = new Date(timestamp);
  // en-US for three-letter months ("Sep"; en-GB says "Sept").
  const short = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", options).format(date);
  const day = `${short({ weekday: "short" })} ${date.getDate()} ${short({ month: "short" })}`;
  return date.getFullYear() === new Date(now).getFullYear() ? day : `${day} ${date.getFullYear()}`;
}
