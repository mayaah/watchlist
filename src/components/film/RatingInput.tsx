import { type KeyboardEvent, type PointerEvent, useRef, useState } from "react";
import { Star } from "./Stars";

interface RatingInputProps {
  /** 0.5 to 5, or undefined when not rated. */
  value: number | undefined;
  /** `null` clears the rating. */
  onChange: (value: number | null) => void;
}

const STAR_WIDTH = 44;

/**
 * Your own rating: tap the left or right half of a star, or slide along the
 * row (it saves when you let go). Tapping the current rating again clears it.
 */
export default function RatingInput({ value, onChange }: RatingInputProps) {
  // What the stars show while a finger is down, before it's saved.
  const [preview, setPreview] = useState<number | null>(null);
  // Whether this touch has moved to another value, i.e. it's a slide, not a tap.
  const moved = useRef(false);
  const shown = preview ?? value ?? 0;

  const valueAt = (event: PointerEvent<HTMLElement>) => {
    const x = event.clientX - event.currentTarget.getBoundingClientRect().left;
    const halves = Math.ceil((x / STAR_WIDTH) * 2);
    return Math.min(Math.max(halves, 1), 10) / 2;
  };

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture?.(event.pointerId); // keep following outside the row
    moved.current = false;
    setPreview(valueAt(event));
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (preview === null) return;
    const next = valueAt(event);
    if (next === preview) return;
    moved.current = true;
    setPreview(next);
  };

  const onPointerUp = (event: PointerEvent<HTMLElement>) => {
    if (preview === null) return;
    const picked = valueAt(event);
    setPreview(null);
    if (picked !== value) onChange(picked);
    else if (!moved.current) onChange(null);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const now = value ?? 0;
    const next = {
      ArrowRight: now + 0.5,
      ArrowUp: now + 0.5,
      ArrowLeft: now - 0.5,
      ArrowDown: now - 0.5,
      Home: 0,
      End: 5,
      Backspace: 0,
      Delete: 0,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const clamped = Math.min(Math.max(next, 0), 5);
    if (clamped !== now) onChange(clamped || null);
  };

  return (
    <div className="flex flex-col gap-0.5">
      <div className="-ml-1.5 flex items-center justify-between">
        {/* touch-pan-y: sliding sideways rates, dragging up or down still scrolls the page. */}
        <div
          role="slider"
          tabIndex={0}
          aria-label="Your rating"
          aria-valuemin={0}
          aria-valuemax={5}
          aria-valuenow={shown}
          aria-valuetext={shown ? `${shown} out of 5 stars` : "Not rated"}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => setPreview(null)}
          onKeyDown={onKeyDown}
          className="flex h-12 cursor-pointer touch-pan-y items-center rounded-lg select-none focus-visible:outline-2 focus-visible:outline-ink"
        >
          {[0, 1, 2, 3, 4].map((index) => (
            <span key={index} className="flex h-12 w-11 items-center justify-center">
              <Star index={index} value={shown} size={32} />
            </span>
          ))}
        </div>
        {value !== undefined && (
          <button
            type="button"
            aria-label="Clear your rating"
            onClick={() => onChange(null)}
            className="h-11 cursor-pointer pr-1 pl-2.5 text-sm font-semibold text-muted underline"
          >
            Clear
          </button>
        )}
      </div>
      <span className="text-xs text-muted">Tap the left or right half of a star, or slide along the row.</span>
    </div>
  );
}
