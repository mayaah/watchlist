/** One streaming service, as TMDB lists it under "flatrate", "free", and so on. */
export interface RawProvider {
  provider_id: number;
  provider_name: string;
  logo_path?: string | null;
  display_priority?: number;
}

export interface RawOffers {
  free?: RawProvider[];
  /** Free, with ads. */
  ads?: RawProvider[];
  /** Included in a subscription. */
  flatrate?: RawProvider[];
  rent?: RawProvider[];
  buy?: RawProvider[];
}

/** A service that has it for free or as part of its subscription. */
export interface WatchOffer {
  id: number;
  name: string;
  logoPath: string | null;
  label: "Free" | "Subscription";
}

/** Where it costs extra, all together. */
export interface PaidOffers {
  label: "Rent" | "Buy" | "Rent or buy";
  names: string[];
}

/** "Netflix Standard with Ads" is still Netflix. "Free with Ads" isn't: it needs no subscription. */
function serviceName(name: string): string {
  const trimmed = name.trim();
  if (/ free with ads$/i.test(trimmed)) return trimmed;
  return trimmed.replace(/ (?:(?:standard|basic) )?with ads$/i, "").replace(/^(paramount plus) premium$/i, "$1");
}

const CHANNEL = /\s+(?:amazon|apple tv) channel$/i;
const keyOf = (name: string) => name.toLowerCase().replace(/\+/g, " plus").replace(/\s+/g, " ");

const byPriority = (a: RawProvider, b: RawProvider) => (a.display_priority ?? 999) - (b.display_priority ?? 999);

/**
 * The services that have it at no extra cost, each once: free, then subscription.
 *
 * TMDB lists some services several times: cheaper tiers, and versions sold
 * inside Prime Video or Apple TV ("MUBI Amazon Channel"). Tiers are merged; a
 * channel is left out only when the service itself is listed too.
 */
export function toWatchOffers({ free = [], ads = [], flatrate = [] }: RawOffers): WatchOffer[] {
  const offers = new Map<string, WatchOffer>();
  const add = (providers: RawProvider[], label: WatchOffer["label"]) => {
    for (const provider of [...providers].sort(byPriority)) {
      const name = serviceName(provider.provider_name);
      const key = keyOf(name);
      if (!offers.has(key)) offers.set(key, { id: provider.provider_id, name, logoPath: provider.logo_path ?? null, label });
    }
  };
  add(free, "Free");
  add(ads, "Free");
  add(flatrate, "Subscription");

  return [...offers.values()].filter(
    ({ name }) => !CHANNEL.test(name) || !offers.has(keyOf(name.replace(CHANNEL, ""))),
  );
}

/** Everywhere it can be rented or bought, or undefined if nowhere. */
export function toPaidOffers({ rent = [], buy = [] }: RawOffers): PaidOffers | undefined {
  const names = new Set([...rent, ...buy].sort(byPriority).map((provider) => provider.provider_name.trim()));
  if (names.size === 0) return undefined;
  return { label: buy.length === 0 ? "Rent" : rent.length === 0 ? "Buy" : "Rent or buy", names: [...names] };
}
