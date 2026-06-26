import { db } from "./firebase.js";

import {
    doc,
    getDoc,
    updateDoc
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

/* ===========================
   Sidebar Navigation
=========================== */

const buttons = document.querySelectorAll(".nav-btn");
const pages = document.querySelectorAll(".page");
const pageTitle = document.getElementById("pageTitle");

buttons.forEach(button => {

    button.addEventListener("click", () => {

        buttons.forEach(btn => btn.classList.remove("active"));

        button.classList.add("active");

        pages.forEach(page => page.classList.remove("active"));

        const page = document.getElementById(button.dataset.page);

        if (page) page.classList.add("active");

        pageTitle.innerText = button.innerText.trim();

    });

});

/* ===========================
   Firebase Config Loader
=========================== */

const configRef = doc(db, "config", "app");

async function loadConfig() {

    try {

        const snap = await getDoc(configRef);

        if (!snap.exists()) return;

        const data = snap.data();

        document.getElementById("currentVersion").innerText =
            data.version;

        document.getElementById("maintenanceStatus").innerText =
            data.maintenance ? "ON" : "OFF";

    } catch (e) {

        console.error(e);

    }

}

loadConfig();

/* ===========================
   Maintenance Button
=========================== */

const maintenanceBtn =
document.getElementById("maintenanceBtn");

let maintenance = false;

maintenanceBtn.addEventListener("click", async () => {

    maintenance = !maintenance;

    try{

        await updateDoc(configRef,{

            maintenance:maintenance

        });

        document.getElementById("maintenanceStatus")
        .innerText = maintenance ? "ON" : "OFF";

        maintenanceBtn.innerText =
        maintenance ?
        "Disable Maintenance" :
        "Enable Maintenance";

    }

    catch(e){

        console.error(e);

    }

});

/* ===========================
   Notification Button
=========================== */

const notifyBtn =
document.getElementById("sendNotification");

if(notifyBtn){

notifyBtn.addEventListener("click",()=>{

const title=
document.getElementById("notificationTitle").value;

const message=
document.getElementById("notificationMessage").value;

console.log(title);

console.log(message);

alert("Notification system will be connected next.");

});

}

/* ===========================
   Publish Update
=========================== */

const publishBtn=
document.getElementById("publishUpdate");

if(publishBtn){

publishBtn.addEventListener("click",()=>{

const version=
document.getElementById("version").value;

const notes=
document.getElementById("releaseNotes").value;

const apk=
document.getElementById("apkFile").files[0];

console.log(version);

console.log(notes);

console.log(apk);

alert("APK upload comes next.");

});

}

/* ===========================
   Clear Logs
=========================== */

const clearLogs=
document.getElementById("clearLogs");

if(clearLogs){

clearLogs.addEventListener("click",()=>{

const logs=
document.getElementById("logsBox");

if(logs){

logs.value="";

}

});

}