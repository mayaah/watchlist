import { useState } from "react";
import { signOut } from "../../services/auth";
import { PERSON_NAMES, type Person } from "../../types";
import { ChevronDownIcon } from "../list/icons";
import Sheet from "../ui/Sheet";
import PersonBadge from "./PersonBadge";
import ServicesLink from "./ServicesLink";

/** The line above the Watchlist title when signed in; opens the account sheet. */
export default function AccountButton({ person }: { person: Person }) {
  const [open, setOpen] = useState(false);
  const name = PERSON_NAMES[person];

  return (
    <>
      {/* 44px tall to tap, but the negative margins keep the header its usual height. */}
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`Signed in as ${name}. Open account`}
        onClick={() => setOpen(true)}
        className="relative -my-3.5 -ml-1 flex h-11 cursor-pointer items-center gap-1.5 px-1"
      >
        <PersonBadge person={person} className="size-5 text-[10px]" />
        <span className="font-mono text-xs tracking-[0.04em]">{name.toUpperCase()}</span>
        <ChevronDownIcon />
      </button>

      <Sheet open={open} onClose={() => setOpen(false)} label="Account" closeLabel="Close account">
        <div className="flex flex-col gap-[18px] pt-1.5">
          <div className="flex items-center gap-3.5">
            <PersonBadge person={person} className="size-[52px] text-[22px]" />
            <div className="flex flex-col gap-0.5">
              <span className="text-xl leading-tight font-bold">{name}</span>
              <span className="text-[13px] text-muted">Signed in with Google</span>
            </div>
          </div>
          <div className="h-px bg-divider" />
          <ServicesLink />
          <button
            type="button"
            onClick={() => signOut().catch(console.error)}
            className="h-[52px] cursor-pointer rounded-[14px] border border-line bg-surface text-base font-bold"
          >
            Sign out
          </button>
        </div>
      </Sheet>
    </>
  );
}
