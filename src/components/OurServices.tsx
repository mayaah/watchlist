import { useState } from "react";
import { Link, useLocation } from "react-router";
import { useOurServices } from "../hooks/useOurServices";
import { useServiceLogos } from "../hooks/useServiceLogos";
import { setService } from "../services/settings";
import { SERVICES } from "../utils/services";
import { CheckIcon, ChevronLeftIcon } from "./list/icons";
import JustWatchCredit from "./ui/JustWatchCredit";
import ServiceLogo from "./ui/ServiceLogo";

/** Tick the streaming services we have (`/services`). Each tick saves right away. */
export default function OurServices() {
  const { picked, loading } = useOurServices();
  const logos = useServiceLogos();
  const [error, setError] = useState(false);
  // The list it was opened from.
  const { state } = useLocation();
  const from = (state as { from?: string } | null)?.from ?? "/movies";

  const toggle = async (id: number) => {
    setError(false);
    try {
      await setService(id, !picked.has(id));
    } catch (e) {
      console.error(e);
      setError(true);
    }
  };

  return (
    <div className="mx-auto flex h-dvh max-w-[640px] flex-col">
      <header className="flex flex-none items-center justify-between border-b border-line py-2 pr-5 pl-1">
        <Link to={from} className="flex h-11 items-center gap-1 px-2 text-[15px] font-medium">
          <ChevronLeftIcon />
          {from.startsWith("/watched") ? "Watched" : "To watch"}
        </Link>
        {!loading && <span className="font-mono text-xs text-muted">{picked.size} PICKED</span>}
      </header>

      <main className="scrollbar-none flex-1 overflow-y-auto px-5 pt-[18px] pb-6">
        <h1 className="text-[26px] leading-tight font-bold tracking-[-0.02em]">Our streaming services</h1>
        <p className="mt-1.5 mb-2.5 text-sm leading-[1.45] text-muted">
          Tick the ones you have. Shared by Sam and Maya, and used by the “On our services” filter.
        </p>
        <fieldset disabled={loading}>
          <legend className="sr-only">Streaming services</legend>
          {SERVICES.map(({ id, name }) => {
            const on = picked.has(id);
            return (
              <label key={id} className="relative flex min-h-[60px] cursor-pointer items-center gap-3 border-b border-divider">
                <input type="checkbox" checked={on} onChange={() => toggle(id)} className="peer sr-only" />
                <ServiceLogo name={name} logoPath={logos[id] ?? null} />
                <span className={`flex-1 text-base ${on ? "font-bold" : "font-medium"}`}>{name}</span>
                <span
                  aria-hidden="true"
                  className={`flex size-[26px] flex-none items-center justify-center rounded-lg outline-offset-2 outline-ink peer-focus-visible:outline-2 ${
                    on ? "bg-ink text-paper" : "border-2 border-outline"
                  }`}
                >
                  {on && <CheckIcon size={18} />}
                </span>
              </label>
            );
          })}
        </fieldset>
        <div className="mt-3.5">
          <JustWatchCredit />
        </div>
      </main>

      <footer className="flex-none border-t border-line px-5 pt-3 pb-6">
        {error && (
          <p role="alert" className="mb-2 text-center text-sm text-play">
            Couldn't save. Check your connection and try again.
          </p>
        )}
        <Link to={from} className="flex h-[54px] items-center justify-center rounded-[14px] bg-ink text-base font-bold text-paper">
          Done
        </Link>
      </footer>
    </div>
  );
}
