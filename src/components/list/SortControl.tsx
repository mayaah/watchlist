import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { useState } from "react";
import type { MediaType } from "../../types";
import { LIST_SORTS, type ListSort } from "../../utils/listSort";
import { CheckIcon, ChevronDownIcon, SortIcon } from "./icons";

interface SortControlProps {
  value: ListSort;
  onChange: (sort: ListSort) => void;
  type: MediaType;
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
export default function SortControl({ value, onChange, type }: SortControlProps) {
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

      <Dialog open={open} onClose={close} className="fixed inset-0 z-30 flex flex-col">
        <button type="button" aria-label="Close sort options" onClick={close} className="min-h-0 flex-1 bg-backdrop" />
        {/* The backdrop colour continues behind the sheet's rounded corners. */}
        <div className="min-h-0 overflow-y-auto bg-backdrop">
          <DialogPanel className="mx-auto flex max-w-[640px] flex-col rounded-t-[20px] bg-surface px-5 pt-2.5 pb-7 text-ink">
            <div aria-hidden="true" className="mb-3 h-1 w-9 self-center rounded-full bg-line" />
            <DialogTitle id="sort-title" className="mb-1.5 text-lg font-bold">Sort by</DialogTitle>
            <div role="radiogroup" aria-labelledby="sort-title" className="flex flex-col">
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
                        {type === "tv" ? hint.replace("FILM", "SHOW") : hint}
                      </span>
                    </span>
                    {on && <CheckIcon />}
                  </button>
                );
              })}
            </div>
          </DialogPanel>
        </div>
      </Dialog>
    </>
  );
}
