import { PERSON_NAMES, type Person } from "../../types";

const colours: Record<Person, string> = {
  sam: "bg-sam-bg text-sam-fg",
  maya: "bg-maya-bg text-maya-fg",
};

/** The round S / M badge. `className` sets the circle and letter size. */
export default function PersonBadge({ person, className }: { person: Person; className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`flex flex-none items-center justify-center rounded-full font-bold ${colours[person]} ${className}`}
    >
      {PERSON_NAMES[person][0]}
    </span>
  );
}
