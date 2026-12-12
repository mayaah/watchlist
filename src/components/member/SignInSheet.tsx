import { type ReactNode, useState } from "react";
import { useMember } from "../../hooks/useMember";
import { signInWithGoogle, signOut } from "../../services/auth";
import { WarningIcon } from "../list/icons";
import Sheet from "../ui/Sheet";
import GoogleLogo from "./GoogleLogo";

interface SignInSheetProps {
  open: boolean;
  onClose: () => void;
}

/**
 * The sign-in prompt. Also explains when sign-in didn't finish, or when the
 * Google account isn't Sam's or Maya's. Once a member is signed in, whatever
 * opened it is replaced by the member version, so it doesn't close itself.
 */
export default function SignInSheet({ open, onClose }: SignInSheetProps) {
  const { email, loading } = useMember();
  const [waiting, setWaiting] = useState(false);
  const [failed, setFailed] = useState(false);
  const wrongAccount = email !== null && !loading && !failed;

  const close = () => {
    setFailed(false);
    onClose();
  };

  const signIn = async () => {
    setWaiting(true);
    setFailed(false);
    try {
      await signInWithGoogle();
    } catch (e) {
      console.error(e);
      setFailed(true);
    } finally {
      setWaiting(false);
    }
  };

  const keepBrowsing = () => {
    signOut().catch(console.error);
    close();
  };

  return (
    <Sheet open={open} onClose={close} label="Sign in" closeLabel="Close sign-in">
      <div className="flex flex-col gap-3.5">
        {failed ? (
          <Notice tone="border-error-line bg-error-bg text-error-fg" title="Sign-in didn't finish">
            It was cancelled or Google couldn't be reached. Nothing has changed.
          </Notice>
        ) : wrongAccount ? (
          <Notice tone="border-warn-line bg-warn-bg text-warn-fg" title="This account can't edit the list">
            You're signed in as {email}. Only Sam's and Maya's accounts can make changes.
          </Notice>
        ) : (
          <>
            <h2 className="text-xl leading-tight font-bold">Sign in to make changes</h2>
            <p className="text-[15px] leading-[1.45] text-muted">
              Only Sam and Maya can add films, mark them watched and rate them. Anyone can browse.
            </p>
          </>
        )}

        <button
          type="button"
          data-autofocus
          disabled={waiting || loading}
          onClick={signIn}
          className="flex h-[52px] cursor-pointer items-center justify-center gap-2.5 rounded-[14px] border border-google-line bg-google-bg text-base font-bold text-google-fg disabled:opacity-60"
        >
          <GoogleLogo />
          {failed ? "Try again" : wrongAccount ? "Use a different account" : "Continue with Google"}
        </button>

        {wrongAccount ? (
          <button type="button" onClick={keepBrowsing} className="h-11 cursor-pointer text-[15px] font-semibold underline">
            Sign out and keep browsing
          </button>
        ) : (
          <button type="button" onClick={close} className="h-11 cursor-pointer text-[15px] font-semibold text-muted">
            Not now
          </button>
        )}
      </div>
    </Sheet>
  );
}

function Notice({ tone, title, children }: { tone: string; title: string; children: ReactNode }) {
  return (
    <div role="alert" className={`flex gap-2.5 rounded-xl border px-3.5 py-3 ${tone}`}>
      <WarningIcon />
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[15px] leading-tight font-bold">{title}</span>
        <span className="text-[13px] leading-[1.4] wrap-anywhere">{children}</span>
      </div>
    </div>
  );
}
