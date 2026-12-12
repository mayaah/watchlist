import { Dialog, DialogPanel } from "@headlessui/react";
import type { ReactNode } from "react";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  /** Accessible name of the sheet. */
  label: string;
  /** Accessible name of the dimmed area, which closes the sheet. */
  closeLabel: string;
  children: ReactNode;
}

/** A panel over the bottom of the screen. Tapping outside or Esc closes it. */
export default function Sheet({ open, onClose, label, closeLabel, children }: SheetProps) {
  return (
    <Dialog open={open} onClose={onClose} aria-label={label} className="fixed inset-0 z-30 flex flex-col">
      <button type="button" aria-label={closeLabel} onClick={onClose} className="min-h-0 flex-1 bg-backdrop" />
      {/* The backdrop colour continues behind the sheet's rounded corners. */}
      <div className="min-h-0 overflow-y-auto bg-backdrop">
        <DialogPanel className="mx-auto flex max-w-[640px] flex-col rounded-t-[20px] bg-surface px-5 pt-2.5 pb-7 text-ink">
          <div aria-hidden="true" className="mb-3 h-1 w-9 self-center rounded-full bg-line" />
          {children}
        </DialogPanel>
      </div>
    </Dialog>
  );
}
