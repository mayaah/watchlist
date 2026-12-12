import { onValue, ref, type Unsubscribe, update } from "firebase/database";
import { database } from "../firebase";

// { "8": true, "38": true }: one entry per picked service, so Sam and Maya
// can each tick something at the same time without undoing the other.
const servicesRef = ref(database, "settings/services");

/** Call `onChange` with the IDs of our streaming services, now and on every change. */
export function subscribeServices(
  onChange: (ids: ReadonlySet<number>) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  return onValue(
    servicesRef,
    (snapshot) => {
      const ids = new Set<number>();
      // Firebase may hand number keys back as an array with gaps; forEach skips those.
      snapshot.forEach((service) => {
        if (service.val() === true) ids.add(Number(service.key));
      });
      onChange(ids);
    },
    onError,
  );
}

/** Tick or untick one service. */
export function setService(id: number, on: boolean): Promise<void> {
  return update(servicesRef, { [id]: on || null });
}
