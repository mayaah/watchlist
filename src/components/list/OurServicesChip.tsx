import { Link, useLocation } from "react-router";
import { useMember } from "../../hooks/useMember";
import SignInButton from "../member/SignInButton";
import { chip, dashedChip } from "./chipStyles";
import { SpinnerIcon, TvIcon } from "./icons";

interface OurServicesChipProps {
  status: "loading" | "notSetUp" | "checking" | "ready";
  on: boolean;
  /** How many titles match; shown when on. */
  count: number;
  onToggle: () => void;
}

/** The "On our services" filter. Until services are picked, it leads to picking them. */
export default function OurServicesChip({ status, on, count, onToggle }: OurServicesChipProps) {
  const { person } = useMember();
  const { pathname, search } = useLocation();

  if (status === "notSetUp") {
    const content = (
      <>
        <TvIcon />
        On our services · Set up
      </>
    );
    return person ? (
      <Link to="/services" state={{ from: pathname + search }} className={dashedChip}>
        {content}
      </Link>
    ) : (
      <SignInButton className={dashedChip}>{content}</SignInButton>
    );
  }
  if (status === "checking") {
    return (
      <button type="button" disabled className={`${chip(false)} text-muted`}>
        <SpinnerIcon />
        Checking services…
      </button>
    );
  }
  return (
    <button type="button" aria-pressed={on} disabled={status === "loading"} onClick={onToggle} className={chip(on)}>
      <TvIcon />
      On our services{on && ` · ${count}`}
    </button>
  );
}
