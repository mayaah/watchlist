import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut } from "firebase/auth";
import { onValue, ref, type Unsubscribe } from "firebase/database";
import { auth, database } from "../firebase";
import { isPerson, type Person } from "../types";

/** Who is using the app. Visitors have no `person`, signed in or not. */
export interface Session {
  /** Sam or Maya, when signed in with their own Google account. */
  person: Person | null;
  /** The Google account's email, when signed in. */
  email: string | null;
  /** Still finding out who this is. */
  loading: boolean;
}

/**
 * Call `onChange` now and whenever someone signs in or out.
 *
 * Who's a member is stored in the database: /members/<uid> is "sam" or
 * "maya". Any other Google account is treated as a visitor.
 */
export function subscribeSession(onChange: (session: Session) => void): Unsubscribe {
  let stopMember: Unsubscribe | undefined;

  const stopAuth = onAuthStateChanged(auth, (user) => {
    stopMember?.();
    stopMember = undefined;
    if (!user) {
      onChange({ person: null, email: null, loading: false });
      return;
    }
    const { email } = user;
    onChange({ person: null, email, loading: true });
    stopMember = onValue(
      ref(database, `members/${user.uid}`),
      (snapshot) => {
        const value: unknown = snapshot.val();
        onChange({ person: isPerson(value) ? value : null, email, loading: false });
      },
      (error) => {
        console.error(error);
        onChange({ person: null, email, loading: false });
      },
    );
  });

  return () => {
    stopAuth();
    stopMember?.();
  };
}

/** Open Google's sign-in window. Rejects if it's closed or fails. */
export async function signInWithGoogle(): Promise<void> {
  const provider = new GoogleAuthProvider();
  // Always offer the account list, so a wrong account can be swapped.
  provider.setCustomParameters({ prompt: "select_account" });
  await signInWithPopup(auth, provider);
}

export function signOut(): Promise<void> {
  return firebaseSignOut(auth);
}
