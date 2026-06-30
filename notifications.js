import { db } from "./firebase.js";
import { showModal } from "./modal.js";

import {
    doc,
    updateDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

const title = document.getElementById("notificationTitle");
const message = document.getElementById("notificationMessage");
const priority = document.getElementById("notificationPriority");
const target = document.getElementById("notificationTarget");
const sendBtn = document.getElementById("sendNotification");

sendBtn?.addEventListener("click", async () => {

    const notificationTitle = title.value.trim();
    const notificationMessage = message.value.trim();
    const notificationPriority = priority.value;
    const notificationTarget = target.value;

    if (!notificationTitle || !notificationMessage) {
        alert("Please enter a title and message.");
        return;
    }

    if (notificationTarget === "general") {

        showModal({

            titleText: "Send Notification",

            messageText:
                "This notification will be sent to EVERY EREN user.\n\nAre you sure you want to continue?",

            iconText: "🚨",

            confirmText: "Send",

            cancelText: "Cancel",

            onConfirm: async () => {
                await sendNotification(
                    notificationTitle,
                    notificationMessage,
                    notificationPriority,
                    notificationTarget
                );
            }

        });

        return;
    }

    await sendNotification(
        notificationTitle,
        notificationMessage,
        notificationPriority,
        notificationTarget
    );

});

async function sendNotification(
    notificationTitle,
    notificationMessage,
    notificationPriority,
    notificationTarget
) {

    try {

        await updateDoc(
            doc(db, "notifications", notificationTarget),
            {
                title: notificationTitle,
                message: notificationMessage,
                priority: notificationPriority,
                appVersion: "all",
                sent: false,
                timestamp: serverTimestamp()
            }
        );

        alert("Notification sent successfully.");

        title.value = "";
        message.value = "";
        priority.value = "normal";
        target.value = "beta";

    } catch (e) {

        console.error(e);

        alert("Failed to send notification.");

    }

}