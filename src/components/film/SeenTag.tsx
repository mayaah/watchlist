import type { ReactNode } from "react";
import type { Person } from "../../types";

const colours: Record<Person, string> = {
  sam: "bg-sam-bg text-sam-fg",
  maya: "bg-maya-bg text-maya-fg",
};

/** A small tag in someone's colour. Not a button; see SeenPill for that. */
export default function SeenTag({ person, children }: { person: Person; children: ReactNode }) {
  return (
    <span className={`flex h-[22px] items-center rounded-full px-2 text-xs font-semibold whitespace-nowrap ${colours[person]}`}>{children}</span>
  );
}
