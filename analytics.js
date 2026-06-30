import { db } from "./firebase.js";

import {
    doc,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

const statusRef = doc(db, "status", "app");

onSnapshot(statusRef, (snapshot) => {

    if (!snapshot.exists()) return;

    const data = snapshot.data();

    document.getElementById("appStatus").innerText =
        data.connected ? "🟢 Online" : "🔴 Offline";

    document.getElementById("appVersion").innerText =
        data.version;

    document.getElementById("deviceType").innerText =
        data.device;

    document.getElementById("buildType").innerText =
        data.build;

});