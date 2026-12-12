/**
 * YouTube's embeddable address for any kind of YouTube link
 * (youtube.com/watch?v=…, youtu.be/…, /shorts/…). Other URLs, and links that
 * are already embeds, come back unchanged.
 */
export function toEmbedUrl(url: string): string {
  let parsed: URL;
  try {
    parsed = new URL(url.trim());
  } catch {
    return url;
  }
  const host = parsed.hostname.replace(/^(www|m)\./, "");
  let id: string | null | undefined;
  if (host === "youtu.be") id = parsed.pathname.split("/")[1];
  else if (host === "youtube.com" && parsed.pathname === "/watch") id = parsed.searchParams.get("v");
  else if (host === "youtube.com" && parsed.pathname.startsWith("/shorts/")) id = parsed.pathname.split("/")[2];
  return id ? `https://www.youtube.com/embed/${id}` : url;
}
