import { useState } from "react";
import { formatWatchedDay } from "../../utils/format";
import { fromDateInput, toDateInput } from "../../utils/dateInput";
import { CalendarIcon } from "../list/icons";

interface DateButtonProps {
  /** Accessible name, e.g. "Change watched date". */
  label: string;
  value: number;
  onChange: (time: number) => void;
  /** Text before the date, e.g. "since". */
  prefix?: string;
  /** Background while pressed. */
  pressed: string;
}

/**
 * The date in the Watched and Watching bars; tapping it opens the device's date picker.
 * The real date input lies invisibly on top, so a tap goes straight to it
 * (opening the picker from a separate button is unreliable on iPhones).
 */
export default function DateButton({ label, value, onChange, prefix, pressed }: DateButtonProps) {
  const [today] = useState(() => toDateInput(Date.now()));

  return (
    <span className={`relative -ml-0.5 flex h-11 items-center gap-[5px] rounded-lg px-1.5 whitespace-nowrap has-focus-visible:outline-2 has-focus-visible:outline-current ${pressed}`}>
      <span className="underline decoration-dotted decoration-2 underline-offset-4">
        {/* No room for it next to Stop on the narrowest phones. */}
        {prefix && <span className="max-[374px]:hidden">{prefix} </span>}
        {formatWatchedDay(value)}
      </span>
      <CalendarIcon />
      <input
        type="date"
        aria-label={label}
        min="1900-01-01"
        max={today}
        defaultValue={toDateInput(value)}
        onFocus={({ target }) => {
          target.value = toDateInput(value);
          target.max = toDateInput(Date.now()); // the page may have been open since yesterday
        }}
        onClick={(event) => {
          // Desktop browsers only open the picker from the input's own icon.
          try {
            event.currentTarget.showPicker();
          } catch {
            // Not supported; the date can still be typed.
          }
        }}
        onChange={({ target }) => {
          // Skip cleared, half-typed and future dates, and the same day.
          if (!target.value || !target.validity.valid || target.value === toDateInput(value)) return;
          onChange(fromDateInput(target.value));
        }}
        className="absolute inset-0 size-full cursor-pointer appearance-none text-base opacity-0"
      />
    </span>
  );
}
