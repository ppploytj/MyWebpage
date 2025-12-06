const express = require('express');
const app = express();
const mysql = require('mysql');
const multer = require('multer');
const cookieParser = require('cookie-parser');
const bodyParser = require('body-parser');
const path = require('path');

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(cookieParser());

app.use('/public', express.static(path.join(__dirname, 'public')));
app.use('/img', express.static(path.join(__dirname, 'img')));
app.use(express.static(__dirname));

const con = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "sanrio_shop"
});

con.connect(err => {
    if (err) throw err;
    console.log("MySQL Connected!");
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.post('/api/user/login', (req, res) => {
    const { email, password } = req.body;
    con.query(
        "SELECT * FROM user WHERE userEmail=? AND userPass=?",
        [email, password],
        (err, result) => {
            if (err || result.length === 0) return res.json({ success: false });

            res.cookie("sellerID", result[0].userID, { maxAge: 3600000 });
            res.json({ success: true });
        }
    );
});

app.post('/api/user/register', (req, res) => {
    const { username, email, password } = req.body;
    con.query(
        "INSERT INTO user (userName, userEmail, userPass) VALUES (?, ?, ?)",
        [username, email, password],
        err => res.json({ success: !err })
    );
});

app.get('/api/profile', (req, res) => {
    const sellerID = req.cookies.sellerID;
    if (!sellerID) return res.json(null);

    const sql = `
        SELECT 
            u.userName, 
            u.userEmail, 
            u.userTel, 
            u.userAddress,
            u.profilePic,
            p.paymentMethod AS method,
            p.paymentNumber AS number,
            p.paymentHolder AS holder,
            p.paymentExpire AS expire
        FROM user u
        LEFT JOIN payment p ON u.userID = p.userID
        WHERE u.userID = ?
    `;

    con.query(sql, [sellerID], (err, result) => {
        if (err || result.length === 0) return res.json(null);
        res.json(result[0]);
    });
});

app.post('/api/seller/updateProfile', (req, res) => {
    const id = req.cookies.sellerID;
    if (!id) return res.json({ success: false });

    const field = Object.keys(req.body)[0];
    const value = req.body[field];

    const sql = `UPDATE user SET ${field}=? WHERE userID=?`;
    con.query(sql, [value, id], err => res.json({ success: !err }));
});

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'img/'),
    filename: (req, file, cb) =>
        cb(
            null,
            `user-${req.cookies.sellerID}-${Date.now()}${path.extname(file.originalname)}`
        )
});
const upload = multer({ storage });

app.post('/api/seller/uploadPic', upload.single("profilePic"), (req, res) => {
    const id = req.cookies.sellerID;
    if (!id) return res.json({ success: false });

    const imgPath = "/" + req.file.path.replace(/\\/g, "/");

    con.query("UPDATE user SET profilePic=? WHERE userID=?", [imgPath, id], err =>
        res.json({ success: !err, img: imgPath })
    );
});

app.post('/api/payment/update', (req, res) => {
    const sellerID = req.cookies.sellerID;
    if (!sellerID) return res.json({ success: false, message: "Not logged in" });

    const { method, number, holder, expire } = req.body;

    if (!method || !number || !holder || !expire) {
        console.log("Missing fields =>", req.body);
        return res.json({ success: false });
    }

    con.query(`SELECT paymentID FROM payment WHERE userID=?`, [sellerID], (err, rows) => {
        if (err) return res.json({ success: false });

        if (rows.length > 0) {
            // UPDATE
            con.query(
                `UPDATE payment SET paymentMethod=?, paymentNumber=?, paymentHolder=?, paymentExpire=? WHERE userID=?`,
                [method, number, holder, expire, sellerID],
                err2 => {
                    if (err2) console.log(err2);
                    res.json({ success: !err2 });
                }
            );
        } else {
            // INSERT
            con.query(
                `INSERT INTO payment (userID, paymentMethod, paymentNumber, paymentHolder, paymentExpire)
                 VALUES (?, ?, ?, ?, ?)`,
                [sellerID, method, number, holder, expire],
                err3 => {
                    if (err3) console.log(err3);
                    res.json({ success: !err3 });
                }
            );
        }
    });
});

const productStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'img/'),
    filename: (req, file, cb) =>
        cb(null, `productImage-${Date.now()}${path.extname(file.originalname)}`)
});
const uploadProduct = multer({ storage: productStorage });

app.post('/addProduct', uploadProduct.single("productImage"), (req, res) => {
    const sellerID = req.cookies.sellerID;
    if (!sellerID) return res.json({ success: false, message: "Please login first" });

    const { productName, productPrice, productUnit } = req.body;
    const productImg = req.file ? req.file.filename : null;

    if (!productName || !productPrice || !productUnit || !productImg) {
        return res.json({ success: false, message: "Missing fields" });
    }

    const sql = `
        INSERT INTO products (userID, productName, productPrice, productUnit, productImg)
        VALUES (?, ?, ?, ?, ?)
    `;

    con.query(sql, [sellerID, productName, productPrice, productUnit, productImg], err => {
        if (err) return res.json({ success: false, error: err.message });
        res.json({ success: true });
    });
});

app.get('/getMyProducts', (req, res) => {
    const sellerID = req.cookies.sellerID;

    if (!sellerID) {
        return res.json([]);
    }

    const sql = "SELECT * FROM products WHERE userID = ?";
    con.query(sql, [sellerID], (err, result) => {
        if (err) {
            console.log(err);
            return res.json([]);
        }
        res.json(result);
    });
});

app.get("/products", (req, res) => {
    const sql = `
        SELECT 
            p.productID,
            p.productName,
            p.productPrice,
            p.productImg,
            p.productUnit,
            u.userName
        FROM products p
        LEFT JOIN user u ON p.userID = u.userID
    `;
    
    con.query(sql, (err, result) => {
        if (err) return res.status(500).send(err);
        res.json(result);
    });
});

app.post("/api/order/create", (req, res) => {
    const userID = req.cookies.sellerID;
    if (!userID) return res.json({ success: false, message: "Not logged in" });

    const { items, total, discount } = req.body;

    const orderSql = `
        INSERT INTO \`order\` (orderDate, userID, discount, total)
        VALUES (NOW(), ?, ?, ?)
    `;

    con.query(orderSql, [userID, discount, total], (err, result) => {
        if (err) return res.json({ success: false, error: err });

        const orderID = result.insertId; // ได้ orderID ตรงนี้

        let pending = items.length; // ป้องกัน res.json() ซ้ำ

        items.forEach(item => {
            const detailSql = `
                INSERT INTO orderdetail (orderID, productID, quantity, price)
                VALUES (?, ?, ?, ?)
            `;

            con.query(detailSql, [orderID, item.productID, item.qty, item.productPrice], (err) => {
                if (err) console.log("Insert detail error:", err);
            });

            // ตัด stock
            const updateStock = `
                UPDATE products SET productUnit = productUnit - ?
                WHERE productID = ?
            `;

            con.query(updateStock, [item.qty, item.productID], () => {

                pending--;

                // เมื่อรันครบทุก item แล้วค่อยส่ง res.json 1 ครั้ง
                if (pending === 0) {
                    return res.json({ success: true, orderID });
                }
            });
        });
    });
});

app.get("/api/order/myorders", (req, res) => {
    const userID = req.cookies.sellerID;
    con.query(
        "SELECT * FROM `order` WHERE userID=? ORDER BY orderID DESC",
        [userID],
        (err, result) => {
            if (err) return res.status(500).send(err);
            res.json(result);
        }
    );
});

app.get('/getAllOrders', (req, res) => {
    const sellerID = req.cookies.sellerID; 
    if (!sellerID) return res.json([]);

    const sql = `
        SELECT o.orderID, o.orderDate, o.total, u.userName
        FROM \`order\` o
        JOIN user u ON o.userID = u.userID
        WHERE o.orderID IN (
            SELECT DISTINCT orderID
            FROM orderdetail
            WHERE productID IN (SELECT productID FROM products WHERE userID=?)
        )
        ORDER BY o.orderID DESC
    `;

    con.query(sql, [sellerID], (err, result) => {
        if (err) return res.json([]);
        res.json(result);
    });
});

app.get('/getOrderDetails/:orderID', (req, res) => {
    const orderID = req.params.orderID;
    const sellerID = req.cookies.sellerID;

    const infoSql = `
        SELECT o.orderID, o.orderDate, o.total, o.discount,
               u.userName, u.userEmail, u.userAddress
        FROM \`order\` o
        JOIN user u ON o.userID = u.userID
        WHERE o.orderID = ?
    `;

    const itemsSql = `
        SELECT od.productID, od.quantity, od.price,
               p.productImg
        FROM orderdetail od
        JOIN products p ON od.productID = p.productID
        WHERE od.orderID = ? AND p.userID = ?
    `;

    con.query(infoSql, [orderID], (err, infoRows) => {
        if (err || infoRows.length === 0) 
            return res.json({ success: false, message: "Order not found" });

        con.query(itemsSql, [orderID, sellerID], (err2, itemRows) => {
            if (err2) return res.json({ success: false });

            res.json({
                success: true,
                orderInfo: infoRows[0],
                items: itemRows
            });
        });
    });
});

app.listen(3000, () =>
    console.log("SERVER READY → http://localhost:3000")
);