import { PEOPLE, PERSON_NAMES, type Person, type Ratings } from "../../types";
import PersonBadge from "../member/PersonBadge";
import RatingInput from "./RatingInput";
import Stars from "./Stars";

interface RatingsCardProps {
  ratings: Ratings;
  /** Whose rating can be changed; null for visitors. */
  me: Person | null;
  /** `null` clears your rating. */
  onRate: (value: number | null) => void;
}

/** Sam's and Maya's ratings. You can only change your own. */
export default function RatingsCard({ ratings, me, onRate }: RatingsCardProps) {
  return (
    <section aria-labelledby="ratings" className="flex flex-col gap-1.5 rounded-[14px] border border-line bg-surface px-4 py-3.5">
      <h2 id="ratings" className="text-[15px] leading-tight font-bold">Ratings</h2>
      {PEOPLE.map((person, i) => {
        const value = ratings[person];
        const mine = person === me;
        return (
          <div key={person} className={i > 0 ? "mt-1 border-t border-divider pt-2.5" : ""}>
            <div className={`flex items-center gap-2.5 ${mine ? "" : "min-h-11"}`}>
              <PersonBadge person={person} className="size-7 text-[13px]" />
              <span className="min-w-0 flex-1 text-[15px] font-semibold">
                {PERSON_NAMES[person]}
                {mine && <span className="font-normal text-muted"> · your rating</span>}
              </span>
              {value !== undefined && !mine && <Stars value={value} size={20} gap={3} who={PERSON_NAMES[person]} />}
              {value !== undefined ? (
                <span aria-hidden={!mine} className="text-[15px] font-bold">{value}</span>
              ) : (
                <span className="text-[13px] text-muted">{mine ? "Tap to rate" : "Not rated yet"}</span>
              )}
            </div>
            {mine && <RatingInput value={value} onChange={onRate} />}
          </div>
        );
      })}
    </section>
  );
}
