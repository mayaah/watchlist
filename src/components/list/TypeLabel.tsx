import type { MediaType } from "../../types";

/** The small "TV" or "FILM" after a title, for when both are listed together. */
export default function TypeLabel({ type }: { type: MediaType }) {
  return (
    <span className="inline-block flex-none rounded border border-line px-1 py-px align-middle font-mono text-[10px] leading-normal font-normal tracking-normal text-muted">
      {type === "tv" ? "TV" : "FILM"}
    </span>
  );
}
