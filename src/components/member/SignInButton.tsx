import { type ReactNode, useState } from "react";
import SignInSheet from "./SignInSheet";

/** A button that opens the sign-in prompt. */
export default function SignInButton({ className, children }: { className: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className={className}>
        {children}
      </button>
      <SignInSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}
