import { useState } from "react";
import { toEmbedUrl } from "../../utils/youtube";
import { PlayIcon } from "../list/icons";

/** A trailer that only loads YouTube once you press play. */
export default function TrailerPlayer({ url, title }: { url: string; title: string }) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    const src = toEmbedUrl(url);
    return (
      <iframe
        className="aspect-video w-full rounded-[14px] bg-[#1e1e1c]"
        src={src + (src.includes("?") ? "&" : "?") + "autoplay=1"}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
    );
  }
  return (
    <button
      type="button"
      aria-label="Play trailer"
      onClick={() => setPlaying(true)}
      className="relative flex aspect-video w-full cursor-pointer items-center justify-center rounded-[14px] bg-[#1e1e1c] text-paper"
    >
      <span className="flex size-[60px] items-center justify-center rounded-full bg-play">
        <PlayIcon />
      </span>
      <span className="absolute bottom-3 left-3.5 font-mono text-xs">TRAILER</span>
    </button>
  );
}
