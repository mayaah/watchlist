import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import "firebase/compat/database";
import "firebase/compat/storage";

// TODO: Tighten Firebase Realtime Database security rules.
// Right now /movies is readable (and likely writable) by anyone with the
// database URL, no auth required: anyone could read, edit or wipe the list.
// Plan: add Firebase Auth (e.g. Google sign-in for Maya & Sam) and set rules so
// only those accounts can write, e.g. ".write": "auth != null && auth.uid in [...]".
const config = {
  apiKey: "AIzaSyBMTrMyMQ3nf5QHMEO3YxEwU-c7bZ_ZKwA",
  authDomain: "watchlist-e6c0d.firebaseapp.com",
  databaseURL: "https://watchlist-e6c0d-default-rtdb.firebaseio.com/",
  projectId: "watchlist-e6c0d",
  storageBucket: "watchlist-e6c0d.appspot.com",
  messagingSenderId: "91967076817",
  appId: "1:91967076817:web:167672d73ecbf58eeac8f0",
};


 firebase.initializeApp(config);

const auth = firebase.auth();
const database = firebase.database();

export{ firebase, auth, database}