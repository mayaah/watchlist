import { describe, expect, it } from "vitest";
import { toEmbedUrl } from "./youtube";

describe("toEmbedUrl", () => {
  const embed = "https://www.youtube.com/embed/abc123";

  it("converts the links people copy", () => {
    expect(toEmbedUrl("https://www.youtube.com/watch?v=abc123")).toBe(embed);
    expect(toEmbedUrl("https://m.youtube.com/watch?v=abc123&t=10s")).toBe(embed);
    expect(toEmbedUrl(" https://youtu.be/abc123?si=xyz ")).toBe(embed);
    expect(toEmbedUrl("https://youtube.com/shorts/abc123")).toBe(embed);
  });

  it("leaves embeds, other sites and half-typed text alone", () => {
    expect(toEmbedUrl(embed)).toBe(embed);
    expect(toEmbedUrl("https://vimeo.com/123")).toBe("https://vimeo.com/123");
    expect(toEmbedUrl("https://")).toBe("https://");
    expect(toEmbedUrl("")).toBe("");
  });
});
