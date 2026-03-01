// firebase.js

import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// 🔥 CONFIGURACIÓN DE TU PROYECTO
const firebaseConfig = {
  apiKey: "AIzaSyA8ULvQynEtTH46OadcB-yC3TUYqIGG0Es",
  authDomain: "app-barron.firebaseapp.com",
  projectId: "app-barron",
  storageBucket: "app-barron.firebasestorage.app",
  messagingSenderId: "541416918105",
  appId: "1:541416918105:web:32682cd80cbe22a8ae3548"
};

// 🔥 EVITA INICIALIZAR MÁS DE UNA VEZ (CRUCIAL EN EXPO)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// 🔥 BASE DE DATOS (Firestore)
const db = getFirestore(app);

// 🔥 AUTENTICACIÓN (lista para login futuro)
const auth = getAuth(app);

// 🔥 EXPORTACIONES
export { db, auth };