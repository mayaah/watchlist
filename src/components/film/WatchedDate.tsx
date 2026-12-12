import { useState } from "react";
import { formatWatchedDay } from "../../utils/format";
import { fromDateInput, toDateInput } from "../../utils/dateInput";
import { CalendarIcon } from "../list/icons";

interface WatchedDateProps {
  value: number;
  onChange: (time: number) => void;
}

/**
 * The date in the Watched bar; tapping it opens the device's date picker.
 * The real date input lies invisibly on top, so a tap goes straight to it
 * (opening the picker from a separate button is unreliable on iPhones).
 */
export default function WatchedDate({ value, onChange }: WatchedDateProps) {
  const [today] = useState(() => toDateInput(Date.now()));

  return (
    <span className="relative -ml-0.5 flex h-11 items-center gap-[5px] rounded-lg px-1.5 has-focus-visible:outline-2 has-focus-visible:outline-current has-active:bg-done-pressed">
      <span className="underline decoration-dotted decoration-2 underline-offset-4">{formatWatchedDay(value)}</span>
      <CalendarIcon />
      <input
        type="date"
        aria-label="Change watched date"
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
