import { PEOPLE, PERSON_NAMES, type Ratings } from "../../types";
import Stars from "../film/Stars";
import PersonBadge from "../member/PersonBadge";

/** Both ratings in one small line, for the Watched list. */
export default function RatingsLine({ ratings }: { ratings: Ratings }) {
  if (PEOPLE.every((person) => ratings[person] === undefined)) {
    return <div className="mt-0.5 text-xs text-muted">Not rated yet</div>;
  }
  return (
    <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1">
      {PEOPLE.map((person) => {
        const value = ratings[person];
        return (
          <span key={person} className="flex items-center gap-1">
            <PersonBadge person={person} className="size-4 text-[9px]" />
            {value === undefined ? (
              <span role="img" aria-label={`${PERSON_NAMES[person]}: not rated`} className="text-xs leading-none text-muted">
                –
              </span>
            ) : (
              <Stars value={value} size={12} gap={1} who={PERSON_NAMES[person]} />
            )}
          </span>
        );
      })}
    </div>
  );
}
