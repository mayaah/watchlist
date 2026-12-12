import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

// This config isn't secret: Firebase web config is meant to be public. Access
// is controlled by the database's security rules; see database.rules.json.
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
