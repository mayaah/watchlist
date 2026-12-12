import type { ReactNode } from "react";
import { MemberContext } from "../hooks/useMember";

/** For tests: renders as if Maya were signed in. Use as `render(ui, { wrapper: AsMember })`. */
export default function AsMember({ children }: { children: ReactNode }) {
  return <MemberContext value={{ person: "maya", email: "maya@example.com", loading: false }}>{children}</MemberContext>;
}
