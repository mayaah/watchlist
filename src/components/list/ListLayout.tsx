import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { useMember } from "../../hooks/useMember";
import type { MediaType } from "../../types";
import AccountButton from "../member/AccountButton";
import SignInButton from "../member/SignInButton";
import { PlusIcon } from "./icons";

export type ListTab = "toWatch" | "watched";

interface ListLayoutProps {
  tab: ListTab;
  type: MediaType;
  onTypeChange: (type: MediaType) => void;
  counts: Record<ListTab, number>;
  /** Search row, chips or summary: the bottom of the header. */
  controls: ReactNode;
  children: ReactNode;
}

const typeButton = (on: boolean) =>
  `px-3 text-sm font-semibold ${on ? "bg-ink text-paper" : "bg-surface text-muted"}`;

const tabLink = (on: boolean) =>
  `flex h-11 items-center justify-center gap-2 rounded-[10px] text-base font-bold ${
    on ? "bg-surface shadow-[0_1px_3px_var(--color-shade)]" : ""
  }`;

/**
 * The shared header of To watch and Watched (title, Films/TV, add, the two
 * tabs) above a scrolling list. One centred column on wide screens.
 */
export default function ListLayout({ tab, type, onTypeChange, counts, controls, children }: ListLayoutProps) {
  const { person, loading } = useMember();
  const { search } = useLocation(); // keep ?type=tv when switching tabs or adding

  return (
    <div className="mx-auto flex h-dvh max-w-[640px] flex-col">
      <header className="flex flex-none flex-col gap-3.5 border-b border-line px-5 pt-[18px] pb-3">
        <div className="flex items-end justify-between">
          <div>
            {person ? (
              <AccountButton person={person} />
            ) : (
              <p className="m-0 font-mono text-xs tracking-[0.04em] text-muted">SAM &amp; MAYA</p>
            )}
            <h1 className="m-0 text-[34px] leading-[1.05] font-bold tracking-[-0.03em] max-[389px]:text-[30px]">Watchlist</h1>
          </div>
          <div className="flex items-center gap-2">
            <div role="group" aria-label="Films or TV" className="flex h-10 overflow-hidden rounded-full border border-line bg-surface">
              <button type="button" aria-pressed={type === "movie"} onClick={() => onTypeChange("movie")} className={typeButton(type === "movie")}>
                Films
              </button>
              <button type="button" aria-pressed={type === "tv"} onClick={() => onTypeChange("tv")} className={typeButton(type === "tv")}>
                TV
              </button>
            </div>
            {person && (
              <Link
                to={{ pathname: "/add", search }}
                aria-label={type === "tv" ? "Add a TV show" : "Add a film"}
                className="flex size-12 items-center justify-center rounded-full bg-ink text-paper"
              >
                <PlusIcon />
              </Link>
            )}
            {!person && !loading && (
              <SignInButton className="h-11 flex-none cursor-pointer rounded-full bg-ink px-4 text-[15px] font-bold text-paper max-[389px]:px-3">
                Sign in
              </SignInButton>
            )}
          </div>
        </div>

        <nav aria-label="List" className="grid grid-cols-2 gap-1 rounded-[14px] bg-track p-1">
          <Link to={{ pathname: "/movies", search }} aria-current={tab === "toWatch" ? "page" : undefined} className={tabLink(tab === "toWatch")}>
            To watch <span className="font-mono text-[13px] font-normal text-muted">{counts.toWatch}</span>
          </Link>
          <Link to={{ pathname: "/watched", search }} aria-current={tab === "watched" ? "page" : undefined} className={tabLink(tab === "watched")}>
            Watched <span className="font-mono text-[13px] font-normal text-muted">{counts.watched}</span>
          </Link>
        </nav>

        {controls}
      </header>

      <main className="scrollbar-none flex-1 overflow-y-auto px-5 pb-6">{children}</main>
    </div>
  );
}
