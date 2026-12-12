/** A timestamp as `<input type="date">` wants it, in local time: "2026-12-11". */
export function toDateInput(time: number): string {
  const date = new Date(time);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * The day picked in a date input, as a timestamp. Noon, so the day stays the
 * same when it's viewed from a nearby time zone.
 */
export function fromDateInput(value: string): number {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 12).getTime();
}
