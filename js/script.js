window.onload = function() {
    console.log("Page loaded");
    loadProducts(); // เรียกโหลดสินค้า
};

function loadProducts() {
    fetch("/products")
        .then(res => res.json())
        .then(data => {
            const container = document.getElementById("productList");
            container.innerHTML = "";

            data.forEach(item => {
                container.innerHTML += `
                    <div class="product-card" onclick="addToCart(${item.productID}, '${item.productName}', ${item.productPrice}, '${item.productImg}')">

                        <img src="/img/${item.productImg}" class="product-img">

                        <img src="img/heart.png" class="heart-icon">

                        <p class="product-name">${item.productName}</p>

                        <p class="seller-name">Seller: ${item.userName || "Unknown"}</p>

                        <p class="product-price">$ ${item.productPrice}</p>

                        <p class="product-unit">In stock: ${item.productUnit} pcs</p>
                    </div>
                `;
            });
        })
        .catch(err => console.error(err));
}

function saveFeedback() {
    console.log("saveFeedback() called");

    const feedback = document.getElementById("feedbackInput").value;

    if (feedback.trim() === "") {
        alert("Please enter your feedback");
        return;
    }

    fetch("/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ feedback: feedback })
    })
    .then(res => res.json())
    .then(data => {
        alert("Feedback sent!");
        document.getElementById("feedbackInput").value = ""; 
    })
    .catch(err => {
        console.error("Error:", err);
    });
}

function addToCart(id, name, price, img) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    cart.push({
        productID: id,
        productName: name,
        productPrice: price,
        productImg: img,
        qty: 1
    });

    localStorage.setItem("cart", JSON.stringify(cart));
    alert("Added to cart!");
}

document.addEventListener("DOMContentLoaded", () => {
    const saleBtn = document.querySelector(".shop-sale");
    if (saleBtn) saleBtn.addEventListener("click", showDiscountPopup);
});

function showDiscountPopup() {
    const codes = [
        { code: "KITTY25", discount: 25 },
        { code: "CIN50", discount: 50 },
        { code: "KURO75", discount: 75 },
        { code: "MELO100", discount: 100 }
    ];

    const random = codes[Math.floor(Math.random() * codes.length)];

    localStorage.setItem("discountCode", JSON.stringify(random));
    document.getElementById("discount-code").innerText = random.code;
    document.getElementById("discount-popup").style.display = "flex";
}

function closePopup() {
    document.getElementById("discount-popup").style.display = "none";
}