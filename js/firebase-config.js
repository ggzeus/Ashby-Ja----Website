// Configuração do Firebase Ashby Express Jaú
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-analytics.js";

const firebaseConfig = {
  apiKey: "AIzaSyBY-RYuJmN9Hw0LYAIU1ZlnWt1X8wTemVs",
  authDomain: "ashbyjau.firebaseapp.com",
  projectId: "ashbyjau",
  storageBucket: "ashbyjau.firebasestorage.app",
  messagingSenderId: "504300693269",
  appId: "1:504300693269:web:e3f7d1963472d56e596b1c",
  measurementId: "G-KP4JJ5NVQQ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const analytics = getAnalytics(app);

export { db, auth, analytics };
