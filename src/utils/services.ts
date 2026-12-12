import type { WatchOffer } from "./watchOffers";

export interface Service {
  /** TMDB provider ID; also its key in the database. */
  id: number;
  name: string;
  /** Other listings the same service goes by: other tiers, or sold through Amazon or Apple. */
  alsoIds?: number[];
}

/** The services to choose from, in the order they're shown. */
export const SERVICES: Service[] = [
  { id: 38, name: "BBC iPlayer" },
  { id: 41, name: "ITVX" }, // not ITVX Premium (2300), which costs extra
  { id: 103, name: "Channel 4" },
  { id: 8, name: "Netflix", alsoIds: [1796, 175] },
  { id: 9, name: "Prime Video", alsoIds: [2100, 613] },
  { id: 337, name: "Disney+" },
  { id: 350, name: "Apple TV", alsoIds: [2243] },
  { id: 39, name: "NOW", alsoIds: [591] },
  { id: 11, name: "MUBI", alsoIds: [201] },
  { id: 224, name: "BFI Player", alsoIds: [287, 2041] },
  { id: 531, name: "Paramount+", alsoIds: [2303, 2304, 582, 1853] },
  { id: 189, name: "Curzon Home Cinema", alsoIds: [1745] },
];

/** Whether an offer is on one of the `picked` services (their IDs). */
export function isOnOurs(offer: WatchOffer, picked: ReadonlySet<number>): boolean {
  return SERVICES.some(({ id, alsoIds = [] }) => picked.has(id) && (id === offer.id || alsoIds.includes(offer.id)));
}
