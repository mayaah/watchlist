import { useEffect, useRef } from "react";
import type { ToastMessage } from "../../hooks/useMoves";

const SHOWN_FOR = 5000;

/** A short message at the bottom of the screen, with Undo, that goes away by itself. */
export default function Toast({ message, onClose }: { message: ToastMessage | null; onClose: () => void }) {
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => close.current(), SHOWN_FOR);
    return () => clearTimeout(timer);
  }, [message]);

  return (
    // Always there, so screen readers notice when a message appears in it.
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-0 z-20 mx-auto max-w-[640px] px-4 pb-6">
      {message && (
        <div className="pointer-events-auto flex min-h-[52px] items-center justify-between gap-2 rounded-[14px] bg-ink pr-1.5 pl-4 text-[15px] text-paper shadow-[0_6px_20px_var(--color-shade)]">
          <span className="line-clamp-2 py-1 leading-tight font-semibold">{message.text}</span>
          {message.undo && (
            <button type="button" onClick={message.undo} className="h-11 flex-none cursor-pointer px-3 font-bold underline">
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
