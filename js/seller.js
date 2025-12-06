window.onload = pageLoad;
function pageLoad() {

    const addForm = document.getElementById('addProductForm');
    if (addForm) {
        addForm.onsubmit = addProduct;
    }
    const productList = document.getElementById('productList');
    if (productList) {
        readProducts();
    }
    const orderList = document.getElementById('allOrdersTable');
if (orderList) {
    loadOrderList();
}

     const backBtn = document.getElementById("btnBackToOrders");
    if (backBtn) {
        backBtn.addEventListener("click", showOrderList);
    }
}

async function addProduct(event) {
    event.preventDefault();

    const form = document.getElementById('addProductForm');
    const formData = new FormData(form);

    try {
        const response = await fetch('/addProduct', {
            method: 'POST',
            body: formData 
        });

        const result = await response.json();

        if (result.success) {
            alert("ลงสินค้าเรียบร้อย!");
            window.location.href = "products.html";
        } else {
            alert("เกิดข้อผิดพลาด: " + (result.message || result.error));
        }
    } catch (err) {
        console.error("Error:", err);
    }
}
async function readProducts() {
    try {
        const response = await fetch('/getMyProducts');
        const products = await response.json();

        showProducts(products);
    } catch (err) {
        console.error("Error fetching products:", err);
    }
}

// ฟังก์ชันแสดงผลลงตาราง
function showProducts(data) {
    const tbody = document.getElementById("productList");
    tbody.innerHTML = "";

    if (data.length === 0) {
        tbody.innerHTML = "<tr><td colspan='6' style='text-align:center'>ไม่มีสินค้า</td></tr>";
        return;
    }

    data.forEach(item => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${item.productID}</td>
            <td><img src="img/${item.productImg}" class="product-img-preview" style="width:50px; height:50px; object-fit:cover;"></td>
            <td>${item.productName}</td>
            <td>฿${item.productPrice}</td>
            <td>${item.productUnit}</td>
            <td><button onclick="deleteProduct(${item.productID})" style="color:red; border:none; background:none; cursor:pointer;">delete</button></td>
        `;
        tbody.appendChild(row);
    });
}
async function deleteProduct(productID) {
    if (!confirm("คุณแน่ใจหรือว่าต้องการลบสินค้านี้?")) {
        return;
    }
    try {
        const response = await fetch(`/deleteProduct/${productID}`, {
            method: 'DELETE'
        });
        const result = await response.json();
        if (result.success) {
            alert("ลบสินค้าเรียบร้อย!");
            readProducts(); // โหลดรายการสินค้าใหม่
        } else {
            alert("เกิดข้อผิดพลาด: " + (result.message || result.error));
        }
    } catch (err) {
        console.error("Error:", err);
    }
}

//My Orders JS
async function loadOrderList() {
    try {
     
        const response = await fetch('/getAllOrders');
        const orders = await response.json();

        const tbody = document.getElementById('allOrdersTable');
        tbody.innerHTML = ''; // เคลียร์ของเก่า

        if (orders.length === 0) {
            tbody.innerHTML = "<tr><td colspan='5' style='text-align:center'>No orders yet</td></tr>";
            return;
        }

        orders.forEach(order => {
            const dateStr = new Date(order.orderDate).toLocaleDateString('th-TH');
            tbody.innerHTML += `
                <tr>
                    <td>#${order.orderID}</td>
                    <td>${dateStr}</td>
                    <td>${order.userName}</td>
                    <td>฿${order.total}</td>
                    <td>
                        <button onclick="viewOrderDetail(${order.orderID})" class="btn-view">
                            View Detail
                        </button>
                    </td>
                </tr>
            `;
        });
    } catch (err) {
        console.error("Error loading orders:", err);
    }
}

async function viewOrderDetail(orderID) {
    try {
        // สลับหน้า
        document.getElementById('orderListSection').style.display = 'none';
        document.getElementById('orderDetailSection').style.display = 'block';

        const response = await fetch(`/getOrderDetails/${orderID}`); 
        const data = await response.json();

        if (!data.success) {
            alert("ไม่พบข้อมูลออเดอร์");
            return;
        }

        const info = data.orderInfo; // ข้อมูลหัวบิล
        const items = data.items;    // รายการสินค้า

        // หยอดข้อมูลลงหน้าเว็บ
        document.getElementById('orderIdDisplay').innerText = `Order ID: #${info.orderID}`;
        document.getElementById('orderDateDisplay').innerText = `Date: ${new Date(info.orderDate).toLocaleDateString()}`;
        document.getElementById('custName').innerText = info.userName;
        document.getElementById('custEmail').innerText = info.userEmail;
        document.getElementById('custAddress').innerText = info.userAddress;
        document.getElementById('orderTotal').innerText = `฿${info.total}`;

        // หยอดรายการสินค้า
        const itemsList = document.getElementById('orderItemsList');
        itemsList.innerHTML = '';
        items.forEach(item => {
            const subtotal = item.price * item.quantity;
            itemsList.innerHTML += `
                <tr>
                    <td><img src="img/${item.productImg}" 
                    style="width:50px;height:50px;object-fit:cover;"></td>
                    <td>฿${item.price}</td>
                    <td>${item.quantity}</td>
                    <td>฿${subtotal}</td>
                </tr>
            `;
        });

    } catch (err) {
        console.error("Error view detail:", err);
    }
}

function showOrderList() {
    document.getElementById('orderListSection').style.display = 'block';
    
    // ซ่อนหน้ารายละเอียด
    document.getElementById('orderDetailSection').style.display = 'none';
}



