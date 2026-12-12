import { type ReactNode, useEffect, useState } from "react";
import { useWhereToWatch } from "../../hooks/useWhereToWatch";
import { getPosterUrl } from "../../services/tmdb";
import type { Movie } from "../../types";
import type { WatchOffer } from "../../utils/watchOffers";

/** The UK services that have a title. Hidden when it can't be looked up. */
export default function WhereToWatchCard({ movie }: { movie: Movie }) {
  const where = useWhereToWatch(movie);
  if (where === null) return null;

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
          {where.offers.map((offer) => (
            <li key={offer.id}>
              <Row logo={<Logo offer={offer} />}>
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
        <span className="flex min-h-7 items-center gap-1.5">
          Streaming data from
          <span className="rounded bg-ink px-1.5 py-0.5 text-[11px] font-bold text-paper">JustWatch</span>
        </span>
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

function Row({ logo, children }: { logo: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-h-14 items-center gap-3">
      {logo}
      <span className="flex min-w-0 flex-1 flex-col gap-px">{children}</span>
    </div>
  );
}

/** The service's icon, or its first letter until (or unless) that loads. */
function Logo({ offer }: { offer: WatchOffer }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    let stale = false;
    getPosterUrl(offer.logoPath, "w154")
      .then((loaded) => !stale && setUrl(loaded))
      .catch(console.error);
    return () => {
      stale = true;
    };
  }, [offer.logoPath]);

  return (
    <span aria-hidden="true" className="relative flex size-10 flex-none items-center justify-center overflow-hidden rounded-[10px] bg-track text-[15px] font-bold">
      {offer.name[0]}
      {url && <img src={url} alt="" className="absolute inset-0 size-full object-cover" onError={() => setUrl(undefined)} />}
      {/* Keeps dark logos visible in dark mode. */}
      <span className="absolute inset-0 hidden rounded-[10px] border border-outline dark:block" />
    </span>
  );
}
