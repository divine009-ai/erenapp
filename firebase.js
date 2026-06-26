// Firebase SDK
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-app.js";

import {
    getFirestore
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

import {
    getAuth
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";

import {
    getStorage
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-storage.js";

// Firebase Config

const firebaseConfig = {

    apiKey: "AIzaSyClyCRbpD_wKq4xqmePgselVozmR9HFsy0",

    authDomain: "eren-e78a9.firebaseapp.com",

    projectId: "eren-e78a9",

    storageBucket: "eren-e78a9.firebasestorage.app",

    messagingSenderId: "432973790452",

    appId: "1:432973790452:web:9ca7604a87cf71c74f72a1",

    measurementId: "G-KX6485FTEL"

};

// Initialize

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);

const auth = getAuth(app);

const storage = getStorage(app);

export { db, auth, storage };