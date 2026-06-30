let confirmAction = null;

const modal = document.getElementById("erenModal");

const title = document.getElementById("modalTitle");

const message = document.getElementById("modalMessage");

const icon = document.getElementById("modalIcon");

const confirmBtn = document.getElementById("modalConfirm");

const cancelBtn = document.getElementById("modalCancel");

export function showModal({

    titleText,

    messageText,

    iconText = "⚠",

    confirmText = "Confirm",

    cancelText = "Cancel",

    onConfirm

}){

    title.innerText = titleText;

    message.innerText = messageText;

    icon.innerText = iconText;

    confirmBtn.innerText = confirmText;

    cancelBtn.innerText = cancelText;

    confirmAction = onConfirm;

    modal.classList.add("active");

}

confirmBtn.onclick = () =>{

    modal.classList.remove("active");

    if(confirmAction){

        confirmAction();

    }

};

cancelBtn.onclick = () =>{

    modal.classList.remove("active");

};