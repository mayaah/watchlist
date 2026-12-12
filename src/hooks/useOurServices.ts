import { useEffect, useState } from "react";
import { subscribeServices } from "../services/settings";

interface OurServices {
  /** IDs from `SERVICES`. */
  picked: ReadonlySet<number>;
  loading: boolean;
}

/** The streaming services Sam and Maya have, kept live in sync with Firebase. */
export function useOurServices(): OurServices {
  const [state, setState] = useState<OurServices>({ picked: new Set(), loading: true });

  useEffect(
    () =>
      subscribeServices(
        (picked) => setState({ picked, loading: false }),
        (error) => {
          console.error(error);
          setState((s) => ({ ...s, loading: false }));
        },
      ),
    [],
  );

  return state;
}
