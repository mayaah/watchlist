const ALPHABET = "-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz";

/**
 * When a title was added, in milliseconds: the first 8 characters of a
 * Firebase push key are the creation time in base 64. Undefined if `key`
 * isn't a push key.
 */
export function addedAt(key: string): number | undefined {
  if (!/^[-\w]{20}$/.test(key)) return undefined;
  return [...key.slice(0, 8)].reduce((time, char) => time * 64 + ALPHABET.indexOf(char), 0);
}

/** For the list rows, in local time, e.g. { day: "1 Jul", year: "2023" }. */
export function addedDay(time: number): { day: string; year: string } {
  const date = new Date(time);
  const month = new Intl.DateTimeFormat("en-US", { month: "short" }).format(date);
  return { day: `${date.getDate()} ${month}`, year: String(date.getFullYear()) };
}
