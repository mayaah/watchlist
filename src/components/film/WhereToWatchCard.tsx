import type { ReactNode } from "react";
import { useOurServices } from "../../hooks/useOurServices";
import { useWhereToWatch } from "../../hooks/useWhereToWatch";
import type { Movie } from "../../types";
import { isOnOurs } from "../../utils/services";
import { CheckIcon } from "../list/icons";
import JustWatchCredit from "../ui/JustWatchCredit";
import ServiceLogo from "../ui/ServiceLogo";

/** The UK services that have a title, ours first. Hidden when it can't be looked up. */
export default function WhereToWatchCard({ movie }: { movie: Movie }) {
  const where = useWhereToWatch(movie);
  const { picked } = useOurServices();
  if (where === null) return null;
  const offers = where === "loading" ? [] : where.offers.map((offer) => ({ ...offer, ours: isOnOurs(offer, picked) }));
  offers.sort((a, b) => Number(b.ours) - Number(a.ours)); // keeps the order within each group

  return (
    <section aria-labelledby="where-to-watch" className="flex flex-col gap-2 rounded-[14px] border border-line bg-surface px-4 py-3.5">
      <div className="flex items-baseline justify-between">
        <h2 id="where-to-watch" className="text-[15px] leading-tight font-bold">Where to watch</h2>
        <span className="font-mono text-[11px] text-muted">UK</span>
      </div>

      {where === "loading" ? (
        <div role="status" aria-label="Loading streaming services" className="divide-y divide-divider">
          {["w-[120px]", "w-[100px]", "w-20"].map((width) => (
            <Row key={width} logo={<span className="size-10 flex-none rounded-[10px] bg-divider" />}>
              <span className={`mb-1.5 h-3 rounded-full bg-divider ${width}`} />
              <span className="h-2.5 w-20 rounded-full bg-divider" />
            </Row>
          ))}
        </div>
      ) : where.offers.length === 0 && !where.paid ? (
        <div className="flex flex-col gap-1 rounded-xl bg-paper p-3.5">
          <span className="text-[15px] font-semibold">Not streaming in the UK</span>
          <span className="text-[13px] leading-[1.4] text-muted">It isn't on any subscription, free or rental service right now.</span>
        </div>
      ) : (
        <ul className="divide-y divide-divider">
          {offers.map((offer) => (
            <li key={offer.id}>
              <Row logo={<ServiceLogo name={offer.name} logoPath={offer.logoPath} />} tag={offer.ours && <OursTag />}>
                <span className="text-[15px] font-semibold">{offer.name}</span>
                <span className="text-[13px] text-muted">{offer.label}</span>
              </Row>
            </li>
          ))}
          {where.paid && (
            <li>
              <Row logo={<span aria-hidden="true" className="flex size-10 flex-none items-center justify-center rounded-[10px] bg-track text-[17px] font-bold text-muted">£</span>}>
                <span className="text-[15px] font-semibold">{where.paid.label}</span>
                <span className="text-[13px] text-muted">{shortList(where.paid.names)}</span>
              </Row>
            </li>
          )}
        </ul>
      )}

      <div className="flex flex-wrap items-center justify-between gap-x-3 text-xs text-muted">
        <JustWatchCredit />
        {where !== "loading" && where.link && (
          <a href={where.link} target="_blank" rel="noreferrer" className="-my-2 flex h-11 items-center text-[13px] font-semibold text-ink underline">
            See all options
          </a>
        )}
      </div>
    </section>
  );
}

/** "Apple TV Store, Rakuten TV and 3 more" */
function shortList(names: string[]): string {
  if (names.length <= 3) return names.join(", ");
  return `${names.slice(0, 2).join(", ")} and ${names.length - 2} more`;
}

function OursTag() {
  return (
    <span className="flex h-[22px] flex-none items-center gap-[3px] rounded-full bg-ink px-2 text-[11px] font-semibold text-paper">
      <CheckIcon size={11} />
      Ours
    </span>
  );
}

function Row({ logo, tag, children }: { logo: ReactNode; tag?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-h-14 items-center gap-3 py-2">
      {logo}
      <span className="flex min-w-0 flex-1 flex-col gap-px leading-snug">{children}</span>
      {tag}
    </div>
  );
}
