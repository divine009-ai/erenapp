import { db } from "./firebase.js";

import {
    doc,
    updateDoc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

/* ==========================
   SIDEBAR NAVIGATION
========================== */

const buttons = document.querySelectorAll(".nav-btn");
const pages = document.querySelectorAll(".page");
const pageTitle = document.getElementById("pageTitle");

buttons.forEach((button) => {

    button.addEventListener("click", () => {

        buttons.forEach((btn) =>
            btn.classList.remove("active")
        );

        button.classList.add("active");

        pages.forEach((page) =>
            page.classList.remove("active")
        );

        const selectedPage = document.getElementById(
            button.dataset.page
        );

        if (selectedPage) {
            selectedPage.classList.add("active");
        }

        pageTitle.innerText = button.innerText.trim();

    });

});

/* ==========================
   MAINTENANCE BUTTON
========================== */

const configRef = doc(db, "config", "app");

const maintenanceBtn =
    document.getElementById("maintenanceBtn");

const maintenanceStatus =
    document.getElementById("maintenanceStatus");

async function loadMaintenance() {

    try {

        const snap = await getDoc(configRef);

        if (!snap.exists()) return;

        const data = snap.data();

        updateMaintenanceUI(data.maintenance);

    } catch (error) {

        console.error(error);

    }

}

function updateMaintenanceUI(isEnabled) {

    maintenanceStatus.innerText =
        isEnabled ? "ON" : "OFF";

    maintenanceBtn.innerText =
        isEnabled
            ? "Disable Maintenance"
            : "Enable Maintenance";

}

maintenanceBtn?.addEventListener("click", async () => {

    try {

        const snap = await getDoc(configRef);

        if (!snap.exists()) return;

        const current = snap.data().maintenance ?? false;

        const next = !current;

        await updateDoc(configRef, {

            maintenance: next

        });

        updateMaintenanceUI(next);

    } catch (error) {

        console.error(error);

    }

});

loadMaintenance();