import { describe, expect, it } from "vitest";
import { type RawProvider, toPaidOffers, toWatchOffers } from "./watchOffers";

const p = (provider_id: number, provider_name: string, display_priority = provider_id): RawProvider => ({ provider_id, provider_name, display_priority });
const list = (...args: Parameters<typeof toWatchOffers>) => toWatchOffers(...args).map((o) => `${o.name}: ${o.label}`);

describe("toWatchOffers", () => {
  it("lists free services, then subscriptions, each once, leaving out rent and buy", () => {
    expect(
      list({
        rent: [p(3, "Sky Store")],
        flatrate: [p(224, "BFI Player"), p(38, "BBC iPlayer")],
        ads: [p(73, "Tubi TV")],
        free: [p(38, "BBC iPlayer")],
      }),
    ).toEqual(["BBC iPlayer: Free", "Tubi TV: Free", "BFI Player: Subscription"]);
  });

  it("merges the tiers of one subscription", () => {
    expect(list({ flatrate: [p(8, "Netflix"), p(1796, "Netflix Standard with Ads")] })).toEqual(["Netflix: Subscription"]);
    expect(list({ flatrate: [p(1, "Paramount Plus Premium"), p(2, "Paramount Plus Basic with Ads")] })).toEqual(["Paramount Plus: Subscription"]);
    expect(list({ ads: [p(1, "Amazon Prime Video Free with Ads")] })).toEqual(["Amazon Prime Video Free with Ads: Free"]);
  });

  it("hides a channel only when the service itself is listed", () => {
    expect(list({ flatrate: [p(11, "MUBI"), p(201, "MUBI Amazon Channel")] })).toEqual(["MUBI: Subscription"]);
    expect(list({ flatrate: [p(1, "Paramount Plus"), p(2, "Paramount+ Amazon Channel"), p(3, "Paramount Plus Apple TV channel")] })).toEqual(["Paramount Plus: Subscription"]);
    expect(list({ flatrate: [p(201, "MUBI Amazon Channel")] })).toEqual(["MUBI Amazon Channel: Subscription"]);
    expect(list({ flatrate: [p(5, "Curzon Amazon Channel ")], rent: [p(6, "Curzon")] })).toEqual(["Curzon Amazon Channel: Subscription"]);
  });

  it("is empty when nothing is listed", () => {
    expect(toWatchOffers({})).toEqual([]);
  });
});

describe("toPaidOffers", () => {
  it("puts renting and buying together, naming each shop once", () => {
    const apple = p(2, "Apple TV Store");
    expect(toPaidOffers({ buy: [p(5, "YouTube"), apple], rent: [apple, p(3, "Sky Store")] })).toEqual({
      label: "Rent or buy",
      names: ["Apple TV Store", "Sky Store", "YouTube"],
    });
    expect(toPaidOffers({ buy: [apple] })?.label).toBe("Buy");
    expect(toPaidOffers({ rent: [apple] })?.label).toBe("Rent");
    expect(toPaidOffers({ flatrate: [apple] })).toBeUndefined();
  });
});
