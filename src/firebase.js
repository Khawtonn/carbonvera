// Firebase setup: one place that connects the app to the CarbonVera Firebase project.
// (Claude Code, guided mode) Based on the config snippet from the Firebase console.
// Suggested by Claude to keep the keys out of GitHub: the values come from .env
// (not committed). This is Vite's version of the process.env idea in Day 16, slide 15:
// Vite only exposes variables that start with VITE_, through import.meta.env.
import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const app = initializeApp(firebaseConfig)

// Other files import these: auth for sign-in, db for reading/saving shipments.
export const auth = getAuth(app)
export const db = getFirestore(app)
