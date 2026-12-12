import { expect, it } from "vitest";
import { isOnOurs, SERVICES } from "./services";
import type { WatchOffer } from "./watchOffers";

const offer = (id: number): WatchOffer => ({ id, name: "", logoPath: null, label: "Subscription" });

it("counts a picked service's other listings, but nothing else", () => {
  const mubi = new Set([11]);
  expect(isOnOurs(offer(11), mubi)).toBe(true);
  expect(isOnOurs(offer(201), mubi)).toBe(true); // MUBI Amazon Channel
  expect(isOnOurs(offer(8), mubi)).toBe(false);
  expect(isOnOurs(offer(11), new Set())).toBe(false);
});

it("lists every provider ID once", () => {
  const ids = SERVICES.flatMap(({ id, alsoIds = [] }) => [id, ...alsoIds]);
  expect(new Set(ids).size).toBe(ids.length);
});
