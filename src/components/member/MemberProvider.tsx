import { type ReactNode, useEffect, useState } from "react";
import { MemberContext } from "../../hooks/useMember";
import { type Session, subscribeSession } from "../../services/auth";

/** Keeps track of who's signed in, for `useMember()`. */
export default function MemberProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>({ person: null, email: null, loading: true });
  useEffect(() => subscribeSession(setSession), []);
  return <MemberContext value={session}>{children}</MemberContext>;
}
