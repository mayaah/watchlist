import { type MouseEvent, type PointerEvent, type ReactNode, useEffect, useRef, useState } from "react";
import Sheet from "../ui/Sheet";

export interface RowAction {
  label: string;
  icon: ReactNode;
  /** Background and text color. */
  className: string;
  onSelect: () => void;
}

interface RowActionsProps {
  /** Heading of the long-press menu. */
  title: string;
  /** A full swipe triggers the first. Left out for visitors, who only get the row. */
  actions?: RowAction[];
  className?: string;
  /** For the part that slides; needs a background, as the actions are behind it. */
  rowClassName: string;
  children: ReactNode;
}

const ACTION_WIDTH = 84;
/** How far a finger moves before it's a swipe (or a scroll) and not a tap. */
const SLOP = 10;
const LONG_PRESS = 500;
/** Part of the row's width. */
const FULL_SWIPE = 0.55;

/**
 * Shortcuts on a list row: swipe left to reveal the actions, or long-press
 * (or right-click) to get them as a menu.
 */
export default function RowActions({ title, actions, className = "", rowClassName, children }: RowActionsProps) {
  const row = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0); // 0 is closed, negative is slid left
  const [dragging, setDragging] = useState(false);
  const [showActions, setShowActions] = useState(false); // until it has slid closed
  const [menuOpen, setMenuOpen] = useState(false);
  const touch = useRef<{ x: number; y: number; from: number; swiping: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** The touch was a swipe or long-press, so it shouldn't also open the title. */
  const ignoreClick = useRef(false);

  /** Whether something in the menu has been pressed since it opened. */
  const pressedInMenu = useRef(false);

  const openOffset = -(actions?.length ?? 0) * ACTION_WIDTH;
  const isOpen = !dragging && offset !== 0;
  const [rowWidth, setRowWidth] = useState(Infinity);
  const isFullSwipe = dragging && offset < rowWidth * -FULL_SWIPE;

  useEffect(() => () => clearTimeout(timer.current), []);

  // Touching anywhere else closes it, so only one row is open at a time.
  useEffect(() => {
    if (!isOpen) return;
    const close = (event: Event) => {
      if (!row.current?.contains(event.target as Node)) setOffset(0);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [isOpen]);

  if (!actions) return children;

  const openMenu = () => {
    clearTimeout(timer.current);
    touch.current = null;
    ignoreClick.current = true;
    pressedInMenu.current = false;
    setDragging(false);
    setOffset(0);
    setMenuOpen(true);
  };

  const onPointerDown = (event: PointerEvent) => {
    ignoreClick.current = false;
    if (event.pointerType === "mouse" || !event.isPrimary) return;
    touch.current = { x: event.clientX, y: event.clientY, from: offset, swiping: false };
    clearTimeout(timer.current);
    timer.current = setTimeout(openMenu, LONG_PRESS);
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const start = touch.current;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!start.swiping) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < SLOP) return;
      clearTimeout(timer.current);
      if (Math.abs(dy) >= Math.abs(dx)) {
        touch.current = null; // scrolling
        return;
      }
      start.swiping = true;
      ignoreClick.current = true;
      event.currentTarget.setPointerCapture?.(event.pointerId);
      setRowWidth(event.currentTarget.offsetWidth || Infinity);
      setShowActions(true);
      setDragging(true);
    }
    setOffset(Math.min(0, start.from + dx));
  };

  const onPointerUp = () => {
    clearTimeout(timer.current);
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    if (!start.swiping) {
      if (start.from !== 0) {
        ignoreClick.current = true; // tapping an open row only closes it
        setOffset(0);
      }
      return;
    }
    setDragging(false);
    if (isFullSwipe) {
      setOffset(0);
      actions[0].onSelect();
      return;
    }
    // Past a third of the way, finish the movement; otherwise go back.
    const moved = offset - start.from;
    const far = Math.abs(openOffset) / 3;
    const open = start.from === 0 ? moved < -far : moved < far;
    setOffset(open ? openOffset : 0);
  };

  const onPointerCancel = () => {
    clearTimeout(timer.current);
    if (touch.current?.swiping) {
      setDragging(false);
      setOffset(touch.current.from);
    }
    touch.current = null;
  };

  const onClickCapture = (event: MouseEvent) => {
    // detail is 0 for the keyboard, which is never part of a swipe.
    if (!ignoreClick.current || event.detail === 0) return;
    ignoreClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  const select = (action: RowAction) => {
    setOffset(0);
    setMenuOpen(false);
    action.onSelect();
  };

  return (
    <div ref={row} className={`relative ${showActions ? "overflow-hidden" : ""} ${className}`}>
      {showActions && (
        <div inert={!isOpen} className="absolute inset-y-0 right-0 flex" style={{ width: Math.max(-offset, -openOffset) }}>
          {actions.map((action, i) => (
            <button
              key={action.label}
              type="button"
              onClick={() => select(action)}
              // On a full swipe, the first action takes up all the space.
              className={`flex cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden text-[13px] font-bold transition-[flex-grow] duration-150 motion-reduce:transition-none ${
                isFullSwipe && i > 0 ? "w-0 grow-0" : "w-0 grow"
              } ${action.className}`}
            >
              {action.icon}
              {action.label}
            </button>
          ))}
        </div>
      )}
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onClickCapture={onClickCapture}
        onContextMenu={(event) => {
          event.preventDefault();
          openMenu();
        }}
        onTransitionEnd={(event) => {
          if (event.target === event.currentTarget && offset === 0) setShowActions(false);
        }}
        // touch-pan-y: the browser keeps scrolling up and down, sideways is ours.
        // The rest stops phones from selecting text or previewing the link on a long press.
        className={`relative touch-pan-y select-none [-webkit-touch-callout:none] [&_a]:[-webkit-user-drag:none] ${
          dragging ? "" : "transition-transform duration-200 motion-reduce:transition-none"
        } ${showActions ? "shadow-[4px_0_12px_var(--color-shade)]" : ""} ${rowClassName}`}
        style={offset === 0 ? undefined : { transform: `translateX(${offset}px)` }}
      >
        {children}
      </div>

      {/* The menu opens under the finger that's still pressing. Lifting it counts
          as a click on whatever is there, so ignore that one. */}
      <div
        onPointerDownCapture={() => {
          pressedInMenu.current = true;
        }}
        onClickCapture={(event) => {
          if (pressedInMenu.current || event.detail === 0) return;
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} label={title} closeLabel="Close menu">
          <h2 className="mb-3 text-lg leading-tight font-bold">{title}</h2>
          <div className="flex flex-col gap-2.5">
            {actions.map((action) => (
              <button
                key={action.label}
                type="button"
                onClick={() => select(action)}
                className={`flex h-[54px] cursor-pointer items-center justify-center gap-2 rounded-[14px] text-base font-bold ${action.className}`}
              >
                {action.icon}
                {action.label}
              </button>
            ))}
          </div>
        </Sheet>
      </div>
    </div>
  );
}
