import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

// TODO: Tighten Firebase Realtime Database security rules.
// Right now /movies is readable (and likely writable) by anyone with the
// database URL, no auth required: anyone could read, edit or wipe the list.
// Plan: add Firebase Auth (e.g. Google sign-in for Maya & Sam) and set rules so
// only those accounts can write, e.g. ".write": "auth != null && auth.uid in [...]".
//
// This config isn't secret: Firebase web config is meant to be public, and
// access is controlled by the security rules above.
const firebaseConfig = {
  apiKey: "AIzaSyBMTrMyMQ3nf5QHMEO3YxEwU-c7bZ_ZKwA",
  authDomain: "watchlist-e6c0d.firebaseapp.com",
  databaseURL: "https://watchlist-e6c0d-default-rtdb.firebaseio.com/",
  projectId: "watchlist-e6c0d",
  storageBucket: "watchlist-e6c0d.appspot.com",
  messagingSenderId: "91967076817",
  appId: "1:91967076817:web:167672d73ecbf58eeac8f0",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const database = getDatabase(app);
