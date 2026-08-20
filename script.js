// =========================================================
// EREN CONTROL CENTER
// script.js
// =========================================================

import { db } from "./firebase.js";

import {
    doc,
    getDoc,
    setDoc,
    updateDoc,
    collection,
    getDocs,
    query,
    orderBy,
    limit,
    onSnapshot,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";


// =========================================================
// CONFIG
// =========================================================

const configRef = doc(db, "config", "app");


// =========================================================
// DOM HELPERS
// =========================================================

function $(id) {
    return document.getElementById(id);
}

function setText(id, value) {
    const element = $(id);

    if (element) {
        element.textContent = value;
    }
}


// =========================================================
// SIDEBAR NAVIGATION
// =========================================================

const navButtons = document.querySelectorAll(".nav-btn");
const pages = document.querySelectorAll(".page");
const pageTitle = $("pageTitle");

navButtons.forEach((button) => {

    button.addEventListener("click", () => {

        const pageId = button.dataset.page;

        navButtons.forEach((btn) => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        pages.forEach((page) => {
            page.classList.remove("active");
        });

        const selectedPage = $(pageId);

        if (selectedPage) {
            selectedPage.classList.add("active");
        }

        if (pageTitle) {
            pageTitle.textContent =
                button.textContent.trim();
        }

        // Load page-specific data
        if (pageId === "dashboard") {
            loadDashboard();
        }

        if (pageId === "users") {
            loadUsers();
        }

        if (pageId === "analytics") {
            loadAnalytics();
        }

        if (pageId === "logs") {
            loadLogs();
        }

    });

});


// =========================================================
// MAINTENANCE MODE
// =========================================================

const maintenanceBtn = $("maintenanceBtn");
const maintenanceStatus = $("maintenanceStatus");

function updateMaintenanceUI(enabled) {

    if (maintenanceStatus) {
        maintenanceStatus.textContent =
            enabled ? "ON" : "OFF";

        maintenanceStatus.style.color =
            enabled ? "#ff6678" : "#52e39d";
    }

    if (maintenanceBtn) {

        maintenanceBtn.innerHTML =
            enabled
                ? '<i class="fa-solid fa-power-off"></i> Disable Maintenance'
                : '<i class="fa-solid fa-screwdriver-wrench"></i> Enable Maintenance';

    }

}


async function loadMaintenance() {

    try {

        const snapshot =
            await getDoc(configRef);

        if (!snapshot.exists()) {

            await setDoc(
                configRef,
                {
                    maintenance: false,
                    version: "1.0.0",
                    updatedAt: serverTimestamp()
                },
                {
                    merge: true
                }
            );

            updateMaintenanceUI(false);

            return;
        }

        const data = snapshot.data();

        updateMaintenanceUI(
            data.maintenance ?? false
        );

        if (data.version) {
            setText(
                "currentVersion",
                data.version
            );
        }

    } catch (error) {

        console.error(
            "Failed to load maintenance:",
            error
        );

    }

}


maintenanceBtn?.addEventListener(
    "click",
    async () => {

        try {

            maintenanceBtn.disabled = true;

            const snapshot =
                await getDoc(configRef);

            const current =
                snapshot.exists()
                    ? snapshot.data().maintenance ?? false
                    : false;

            const next = !current;

            await setDoc(
                configRef,
                {
                    maintenance: next,
                    updatedAt: serverTimestamp()
                },
                {
                    merge: true
                }
            );

            updateMaintenanceUI(next);

            showToast(
                next
                    ? "Maintenance mode enabled."
                    : "Maintenance mode disabled."
            );

        } catch (error) {

            console.error(error);

            showToast(
                "Could not change maintenance mode."
            );

        } finally {

            maintenanceBtn.disabled = false;

        }

    }
);


// =========================================================
// REAL-TIME CONFIG LISTENER
// =========================================================

onSnapshot(
    configRef,
    (snapshot) => {

        if (!snapshot.exists()) {
            return;
        }

        const data = snapshot.data();

        updateMaintenanceUI(
            data.maintenance ?? false
        );

        if (data.version) {

            setText(
                "currentVersion",
                data.version
            );

        }

        if (data.appStatus) {

            setText(
                "appStatus",
                data.appStatus
            );

        }

    },
    (error) => {

        console.error(
            "Config listener error:",
            error
        );

    }
);


// =========================================================
// USERS
// =========================================================

async function loadUsers() {

    try {

        const usersRef =
            collection(db, "users");

        const snapshot =
            await getDocs(usersRef);

        const totalUsers =
            snapshot.size;

        setText(
            "totalUsers",
            totalUsers
        );

        setText(
            "registeredUsers",
            totalUsers
        );

        setText(
            "userCount",
            totalUsers
        );

    } catch (error) {

        console.error(
            "Failed to load users:",
            error
        );

    }

}


// =========================================================
// ONLINE USERS
// =========================================================

async function loadOnlineUsers() {

    try {

        const usersRef =
            collection(db, "users");

        const snapshot =
            await getDocs(usersRef);

        let online = 0;

        snapshot.forEach((user) => {

            const data = user.data();

            if (
                data.online === true ||
                data.status === "online"
            ) {

                online++;

            }

        });

        setText(
            "onlineUsers",
            online
        );

    } catch (error) {

        console.error(
            "Failed to load online users:",
            error
        );

    }

}


// =========================================================
// VERSION
// =========================================================

async function loadVersion() {

    try {

        const snapshot =
            await getDoc(configRef);

        if (!snapshot.exists()) {
            return;
        }

        const data =
            snapshot.data();

        setText(
            "currentVersion",
            data.version ?? "1.0.0"
        );

    } catch (error) {

        console.error(
            "Failed to load version:",
            error
        );

    }

}


// =========================================================
// DASHBOARD
// =========================================================

async function loadDashboard() {

    await Promise.all([
        loadMaintenance(),
        loadVersion(),
        loadUsers(),
        loadOnlineUsers()
    ]);

}


// =========================================================
// ANALYTICS
// =========================================================

async function loadAnalytics() {

    try {

        const config =
            await getDoc(configRef);

        if (config.exists()) {

            const data =
                config.data();

            setText(
                "firebaseStatus",
                "🟢 Online"
            );

            setText(
                "appStatus",
                data.appStatus === "online"
                    ? "🟢 Online"
                    : "🔴 Offline"
            );

        }

        await loadUsers();

    } catch (error) {

        console.error(
            "Analytics error:",
            error
        );

        setText(
            "firebaseStatus",
            "🔴 Error"
        );

    }

}


// =========================================================
// NOTIFICATIONS
// =========================================================

const sendNotificationBtn =
    $("sendNotification");

const notifyBtn =
    $("notifyBtn");


function openNotifications() {

    const button =
        document.querySelector(
            '.nav-btn[data-page="notifications"]'
        );

    button?.click();

}


notifyBtn?.addEventListener(
    "click",
    openNotifications
);


sendNotificationBtn?.addEventListener(
    "click",
    async () => {

        const title =
            $("notificationTitle")?.value.trim();

        const message =
            $("notificationMessage")?.value.trim();

        const priority =
            $("notificationPriority")?.value ||
            "normal";

        const target =
            $("notificationTarget")?.value ||
            "general";


        if (!title || !message) {

            showToast(
                "Enter a notification title and message."
            );

            return;

        }


        try {

            sendNotificationBtn.disabled = true;

            await setDoc(
                doc(
                    collection(
                        db,
                        "notifications"
                    )
                ),
                {
                    title,
                    message,
                    priority,
                    target,

                    createdAt:
                        serverTimestamp(),

                    status: "pending"
                }
            );


            $("notificationTitle").value = "";

            $("notificationMessage").value = "";

            showToast(
                "Notification queued successfully."
            );


        } catch (error) {

            console.error(
                "Notification error:",
                error
            );

            showToast(
                "Failed to create notification."
            );

        } finally {

            sendNotificationBtn.disabled = false;

        }

    }
);


// =========================================================
// UPDATES
// =========================================================

const publishUpdateBtn =
    $("publishUpdate");

const publishBtn =
    $("publishBtn");


publishBtn?.addEventListener(
    "click",
    () => {

        const button =
            document.querySelector(
                '.nav-btn[data-page="updates"]'
            );

        button?.click();

    }
);


publishUpdateBtn?.addEventListener(
    "click",
    async () => {

        const version =
            $("version")?.value.trim();

        const releaseNotes =
            $("releaseNotes")?.value.trim();

        const forceUpdate =
            $("forceUpdate")?.checked ?? false;


        if (!version) {

            showToast(
                "Enter a version number."
            );

            return;

        }


        if (!releaseNotes) {

            showToast(
                "Enter the release notes."
            );

            return;

        }


        try {

            publishUpdateBtn.disabled = true;


            await setDoc(
                configRef,
                {
                    version,

                    releaseNotes,

                    forceUpdate,

                    updateAvailable: true,

                    updatePublishedAt:
                        serverTimestamp(),

                    updatedAt:
                        serverTimestamp()
                },
                {
                    merge: true
                }
            );


            showToast(
                `EREN ${version} update published.`
            );


            setText(
                "currentVersion",
                version
            );


            $("version").value = "";

            $("releaseNotes").value = "";

            $("forceUpdate").checked = false;


        } catch (error) {

            console.error(
                "Update publishing error:",
                error
            );

            showToast(
                "Failed to publish update."
            );

        } finally {

            publishUpdateBtn.disabled = false;

        }

    }
);


// =========================================================
// LOGS
// =========================================================

async function loadLogs() {

    const logsBox =
        $("logsBox");

    if (!logsBox) {
        return;
    }


    try {

        const logsQuery =
            query(
                collection(db, "logs"),
                orderBy(
                    "createdAt",
                    "desc"
                ),
                limit(50)
            );


        const snapshot =
            await getDocs(logsQuery);


        if (snapshot.empty) {

            logsBox.value =
                "No logs available.";

            return;

        }


        let output = "";


        snapshot.forEach((item) => {

            const data =
                item.data();

            let timestamp = "";

            if (
                data.createdAt &&
                typeof data.createdAt.toDate ===
                    "function"
            ) {

                timestamp =
                    data.createdAt
                        .toDate()
                        .toLocaleString();

            }


            output +=
                `[${timestamp}] ` +
                `${data.message ?? "Unknown event"}\n`;

        });


        logsBox.value = output;


    } catch (error) {

        console.error(
            "Logs error:",
            error
        );

        logsBox.value =
            "Unable to load logs.";

    }

}


// =========================================================
// TOAST
// =========================================================

function showToast(message) {

    let toast =
        document.getElementById(
            "erenToast"
        );


    if (!toast) {

        toast =
            document.createElement(
                "div"
            );

        toast.id =
            "erenToast";


        Object.assign(
            toast.style,
            {
                position: "fixed",
                right: "22px",
                bottom: "22px",
                zIndex: "99999",

                maxWidth: "320px",

                padding: "13px 17px",

                border:
                    "1px solid rgba(70,240,210,.18)",

                borderRadius: "11px",

                background: "#11141c",

                color: "#f4f5f7",

                fontSize: "11px",

                boxShadow:
                    "0 15px 50px rgba(0,0,0,.45)",

                opacity: "0",

                transform:
                    "translateY(8px)",

                transition:
                    "all .18s ease"
            }
        );


        document.body.appendChild(
            toast
        );

    }


    toast.textContent =
        message;


    requestAnimationFrame(() => {

        toast.style.opacity = "1";

        toast.style.transform =
            "translateY(0)";

    });


    clearTimeout(
        toast._timer
    );


    toast._timer =
        setTimeout(() => {

            toast.style.opacity =
                "0";

            toast.style.transform =
                "translateY(8px)";

        }, 3000);

}


// =========================================================
// INITIALIZE
// =========================================================

async function initialize() {

    console.log(
        "================================="
    );

    console.log(
        "       EREN CONTROL CENTER"
    );

    console.log(
        "================================="
    );

    try {

        await loadDashboard();

        console.log(
            "Firebase connection: ONLINE"
        );

    } catch (error) {

        console.error(
            "Dashboard initialization failed:",
            error
        );

    }

}


initialize();