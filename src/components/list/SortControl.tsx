import { useState } from "react";
import type { ListView } from "../../types";
import { LIST_SORTS, type ListSort } from "../../utils/listSort";
import Sheet from "../ui/Sheet";
import { CheckIcon, ChevronDownIcon, SortIcon } from "./icons";

interface SortControlProps {
  value: ListSort;
  onChange: (sort: ListSort) => void;
  view: ListView;
}

/** `short` is the button's label, when it differs from the one in the sheet. */
const OPTIONS: Record<ListSort, { label: string; short?: string; hint: string }> = {
  newest: { label: "Recently added", hint: "NEWEST FIRST" },
  oldest: { label: "Oldest added", hint: "BEEN ON THE LIST LONGEST" },
  shortest: { label: "Shortest first", short: "Shortest", hint: "BY RUNTIME" },
  year: { label: "Release year", hint: "OLDEST FILM FIRST" },
  title: { label: "Title A–Z", short: "A–Z", hint: "ALPHABETICAL" },
};

/** The sort button above the To watch list, and the sheet it opens. */
export default function SortControl({ value, onChange, view }: SortControlProps) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const current = OPTIONS[value];
  const currentLabel = current.short ?? current.label;

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`Sort: ${currentLabel}`}
        onClick={() => setOpen(true)}
        className="flex h-11 cursor-pointer items-center gap-1.5 pl-2 text-sm font-semibold"
      >
        <SortIcon />
        {currentLabel}
        <ChevronDownIcon />
      </button>

      <Sheet open={open} onClose={close} label="Sort by" closeLabel="Close sort options">
        <h2 className="mb-1.5 text-lg font-bold">Sort by</h2>
        <div role="radiogroup" aria-label="Sort by" className="flex flex-col">
          {LIST_SORTS.map((sort) => {
            const { label, hint } = OPTIONS[sort];
            const on = sort === value;
            return (
              <button
                key={sort}
                type="button"
                role="radio"
                aria-checked={on}
                data-autofocus={on || undefined}
                onClick={() => {
                  onChange(sort);
                  close();
                }}
                className="flex h-[54px] flex-none cursor-pointer items-center justify-between border-b border-divider text-left outline-offset-2 focus-visible:outline-2 focus-visible:outline-ink"
              >
                <span className="flex flex-col gap-0.5">
                  <span className={`text-base leading-tight ${on ? "font-bold" : "font-medium"}`}>{label}</span>
                  <span className="font-mono text-[11px] text-muted">
                    {view === "tv" ? hint.replace("FILM", "SHOW") : view === "all" ? hint.replace("FILM ", "") : hint}
                  </span>
                </span>
                {on && <CheckIcon />}
              </button>
            );
          })}
        </div>
      </Sheet>
    </>
  );
}
