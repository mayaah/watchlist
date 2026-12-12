import { createContext, useContext } from "react";
import type { Session } from "../services/auth";

export const MemberContext = createContext<Session>({ person: null, email: null, loading: false });

/**
 * Who is using the app. `person` is "sam" or "maya", or null for visitors,
 * who can browse but not change anything. Provided by MemberProvider.
 */
export const useMember = () => useContext(MemberContext);
