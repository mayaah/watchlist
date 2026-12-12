import type { ReactNode } from "react";
import { Link } from "react-router";
import { useMember } from "../../hooks/useMember";
import type { ListView } from "../../types";
import AccountButton from "../member/AccountButton";
import SignInButton from "../member/SignInButton";
import { PlusIcon } from "./icons";

export type ListTab = "toWatch" | "watched";

interface ListLayoutProps {
  tab: ListTab;
  view: ListView;
  onViewChange: (view: ListView) => void;
  counts: Record<ListTab, number>;
  /** Search row, chips or summary: the bottom of the header. */
  controls: ReactNode;
  children: ReactNode;
}

const VIEWS: { view: ListView; label: string }[] = [
  { view: "all", label: "All" },
  { view: "movie", label: "Films" },
  { view: "tv", label: "TV" },
];

const viewButton = (on: boolean) =>
  `px-2.5 text-sm max-[374px]:px-2 font-semibold ${on ? "bg-ink text-paper" : "bg-surface text-muted"}`;

const tabLink = (on: boolean) =>
  `flex h-11 items-center justify-center gap-2 rounded-[10px] text-base font-bold ${
    on ? "bg-surface shadow-[0_1px_3px_var(--color-shade)]" : ""
  }`;

/**
 * The shared header of To watch and Watched (title, All/Films/TV, add, the two
 * tabs) above a scrolling list. One centred column on wide screens.
 */
export default function ListLayout({ tab, view, onViewChange, counts, controls, children }: ListLayoutProps) {
  const { person, loading } = useMember();

  return (
    <div className="mx-auto flex h-dvh max-w-[640px] flex-col">
      <header className="flex flex-none flex-col gap-3.5 border-b border-line px-5 pt-[18px] pb-3">
        {/* Wraps only on screens too narrow for any phone we use. */}
        <div className="flex flex-wrap items-end justify-between gap-2.5">
          <div>
            {person ? (
              <AccountButton person={person} />
            ) : (
              <div className="flex items-center font-mono text-xs tracking-[0.04em] text-muted">
                SAM &amp; MAYA
                {!loading && (
                  <>
                    <span aria-hidden="true">&nbsp;·</span>
                    {/* 44px tall to tap, without making the header taller. */}
                    <SignInButton className="-my-3.5 flex h-11 cursor-pointer items-center px-1.5 font-sans text-[13px] font-bold tracking-normal text-ink underline underline-offset-[3px]">
                      Sign in
                    </SignInButton>
                  </>
                )}
              </div>
            )}
            <h1 className="m-0 text-[34px] leading-[1.05] font-bold tracking-[-0.03em] max-[389px]:text-[30px]">Watchlist</h1>
          </div>
          <div className="flex items-center gap-2">
            <div role="group" aria-label="Show all, films or TV" className="flex h-10 overflow-hidden rounded-full border border-line bg-surface">
              {VIEWS.map(({ view: option, label }) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={view === option}
                  onClick={() => onViewChange(option)}
                  className={viewButton(view === option)}
                >
                  {label}
                </button>
              ))}
            </div>
            {person && (
              <Link
                to={view === "tv" ? "/add?type=tv" : "/add"}
                aria-label={view === "tv" ? "Add a TV show" : view === "movie" ? "Add a film" : "Add a film or TV show"}
                className="flex size-12 items-center justify-center rounded-full bg-ink text-paper"
              >
                <PlusIcon />
              </Link>
            )}
          </div>
        </div>

        <nav aria-label="List" className="grid grid-cols-2 gap-1 rounded-[14px] bg-track p-1">
          <Link to="/movies" aria-current={tab === "toWatch" ? "page" : undefined} className={tabLink(tab === "toWatch")}>
            To watch <span className="font-mono text-[13px] font-normal text-muted">{counts.toWatch}</span>
          </Link>
          <Link to="/watched" aria-current={tab === "watched" ? "page" : undefined} className={tabLink(tab === "watched")}>
            Watched <span className="font-mono text-[13px] font-normal text-muted">{counts.watched}</span>
          </Link>
        </nav>

        {controls}
      </header>

      <main className="scrollbar-none flex-1 overflow-y-auto px-5 pb-6">{children}</main>
    </div>
  );
}
