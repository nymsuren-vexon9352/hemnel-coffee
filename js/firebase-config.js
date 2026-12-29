import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyDqjGsq5do3HhYp5RzS3NLMkT2AgOrGVq8",
    authDomain: "hemnel-coffee.firebaseapp.com",
    projectId: "hemnel-coffee",
    storageBucket: "hemnel-coffee.firebasestorage.app",
    messagingSenderId: "138247297754",
    appId: "1:138247297754:web:68f6c13b10407e7d2323e3",
    measurementId: "G-CP5TMJJ1ZS"
  };

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);