// src/lib/firebase.js
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

// ❶ paste the web-app config generated in Firebase console
const firebaseConfig = {
  apiKey: "AIzaSyAj5yeIe8EbiFCrCaeGMqpOpDCkuPv-J4g",
  authDomain: "vegetable-freshness.firebaseapp.com",
  projectId: "vegetable-freshness",
  storageBucket: "vegetable-freshness.firebasestorage.app",
  messagingSenderId: "11561504621",
  appId: "1:11561504621:web:b24b53fafcbbe0b6989464",
  measurementId: "G-K2KLGWKWPX"
};

const app = initializeApp(firebaseConfig);

// ❷ export helpers
export const db   = getFirestore(app);
export const auth = getAuth(app);
