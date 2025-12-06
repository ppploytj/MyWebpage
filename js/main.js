document.addEventListener("DOMContentLoaded", loadProfile);

async function loadProfile() {
    try {
        const res = await fetch('/api/profile');
        const u = await res.json();
        if (!u) return;

        if (document.getElementById("side-username")) {
            document.getElementById("side-username").innerText = u.userName;
        }
        if (document.getElementById("side-profile") && u.profilePic) {
            document.getElementById("side-profile").src = u.profilePic;
        }

        if (document.getElementById("display-username")) {
            document.getElementById("display-username").innerText = u.userName;
            document.getElementById("display-email").innerText = u.userEmail;
            document.getElementById("display-phone").innerText = u.userTel || "";
            document.getElementById("display-address").innerText = u.userAddress || "No address provided";

            if (document.getElementById("profile-pic") && u.profilePic) {
                document.getElementById("profile-pic").src = u.profilePic;
            }
        }

        if (document.getElementById("display-method")) {
            document.getElementById("display-method").innerText = u.method || "N/A";
            document.getElementById("display-number").innerText = u.number || "N/A";
            document.getElementById("display-holder").innerText = u.holder || "N/A";
            document.getElementById("display-expire").innerText = u.expire || "N/A";
        }

        if (document.getElementById("display-address")) {
            document.getElementById("display-address").innerText = u.userAddress || "No address provided";
        }
        if (document.getElementById("address-username")) {
            document.getElementById("address-username").innerText = u.userName;
        }

    } catch (err) {
        console.log("Profile load error:", err);
    }
}

function mapField(field, value) {
    return {
        userName: { userName: value },
        userEmail: { userEmail: value },
        fullName: { fullName: value },
        userTel: { userTel: value },
        theme: { theme: value },
        address: { userAddress: value } 
    }[field] || {};
}

function enableEdit(field) {
    const span = document.getElementById(`display-${field}`);
    const action = document.getElementById(`action-${field}`);
    const oldValue = span.innerText;

    span.innerHTML = `<input id="input-${field}" value="${oldValue}" class="edit-input">`;
    action.innerHTML = `
        <button onclick="saveText('${field}')">Save</button>
        <button onclick="cancelEdit('${field}','${oldValue}')">Cancel</button>`;
}

function cancelEdit(field, oldValue) {
    document.getElementById(`display-${field}`).innerText = oldValue;
    document.getElementById(`action-${field}`).innerHTML =
        `<button onclick="enableEdit('${field}')">Edit</button>`;
}

async function saveText(field) {
    const value = document.getElementById(`input-${field}`).value;
    const payload = mapField(field, value);

    const res = await fetch('/api/seller/updateProfile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    const out = await res.json();
    if (out.success) {
        document.getElementById(`display-${field}`).innerText = value;
        document.getElementById(`action-${field}`).innerHTML =
            `<button onclick="enableEdit('${field}')">Edit</button>`;
        alert("Updated Successfully!");
    } else alert("Update Failed");
}

const fileInput = document.getElementById('file-upload');
if (fileInput) {
    fileInput.addEventListener('change', async () => {
        const formData = new FormData();
        formData.append("profilePic", fileInput.files[0]);

        const res = await fetch('/api/seller/uploadPic', { method: "POST", body: formData });
        const out = await res.json();

        if (out.success) {
            if (document.getElementById("profile-pic"))
                document.getElementById("profile-pic").src = out.img;

            if (document.getElementById("side-profile"))
                document.getElementById("side-profile").src = out.img;

            alert("Profile Picture Updated!");
        } else alert("Upload Failed");
    });
}

let isPaymentEditing = false;
let oldPayment = {};

async function togglePaymentEdit() {
    const m = document.getElementById('display-method');
    const n = document.getElementById('display-number');
    const h = document.getElementById('display-holder');
    const e = document.getElementById('display-expire');
    const btn = document.getElementById('edit-btn');

    if (!isPaymentEditing) {
        isPaymentEditing = true;
        oldPayment = {
            method: m.innerText,
            number: n.innerText,
            holder: h.innerText,
            expire: e.innerText
        };

        m.innerHTML = `<input id="input-method" value="${oldPayment.method}">`;
        n.innerHTML = `<input id="input-number" value="${oldPayment.number}">`;
        h.innerHTML = `<input id="input-holder" value="${oldPayment.holder}">`;
        e.innerHTML = `<input id="input-expire" value="${oldPayment.expire}">`;

        btn.innerText = "Save";
        btn.style.backgroundColor = "#4CAF50";

    } else {
        const data = {
            method: document.getElementById("input-method").value,
            number: document.getElementById("input-number").value,
            holder: document.getElementById("input-holder").value,
            expire: document.getElementById("input-expire").value
        };

        const res = await fetch('/api/payment/update', {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        const out = await res.json();
        if (out.success) {
            m.innerText = data.method;
            n.innerText = data.number;
            h.innerText = data.holder;
            e.innerText = data.expire;
            alert("Payment Updated!");
        } else {
            m.innerText = oldPayment.method;
            n.innerText = oldPayment.number;
            h.innerText = oldPayment.holder;
            e.innerText = oldPayment.expire;
            alert("Update Failed");
        }

        btn.innerText = "Edit";
        btn.style.backgroundColor = "";
        isPaymentEditing = false;
    }
}

async function checkout() {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    const subtotal = Number(document.getElementById("summary-subtotal").innerText.replace("$",""));
    const total = Number(document.getElementById("summary-total").innerText.replace("$",""));
    const discount = subtotal - total + 5; // 5 = ค่าส่ง

    const res = await fetch("/api/order/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            items: cart,
            total: total,
            discount: discount
        })
    });

    const out = await res.json();
    if (out.success) {
        alert("Order Completed!");
        localStorage.removeItem("cart"); // ล้างตะกร้า
        window.location.href = "orderhistory.html";
    } else {
        alert("Order failed!");
    }
}

async function loadOrderHistory() {
    const res = await fetch("/api/order/myorders");
    const orders = await res.json();

    const box = document.getElementById("order-history-container");
    box.innerHTML = "";

    orders.forEach(o => {
        box.innerHTML += `
            <div class="order-box">
                <p>Order #${o.orderID}</p>
                <p>Date: ${o.orderDate}</p>
                <p>Total: $${o.total}</p>
            </div>
        `;
    });
}

// EXPORT FUNCTIONS
window.enableEdit = enableEdit;
window.cancelEdit = cancelEdit;
window.saveText = saveText;
window.togglePaymentEdit = togglePaymentEdit;