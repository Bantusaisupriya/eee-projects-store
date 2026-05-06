const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");   


const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

// Multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// MySQL connection
const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "root",
  database: process.env.DB_NAME || "ecommerce",
  port: process.env.DB_PORT || 3306
});

db.connect(err => {
  if (err) {
    console.log("DB Error:", err);
  } else {
    console.log("MySQL Connected");
  }
});

// ================= REGISTER =================
app.post("/register", (req, res) => {
  const { name, email, mobile, password } = req.body;

  const sql = "INSERT INTO users (name, email, mobile, password) VALUES (?, ?, ?, ?)";

  db.query(sql, [name, email, mobile, password], (err, result) => {
    if (err) {
      console.log(err);
      return res.json({ status: "error" });
    }

    res.json({ status: "success" });
  });
});

// ================= LOGIN =================
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  const sql = "SELECT * FROM users WHERE email = ? AND password = ?";

  db.query(sql, [email, password], (err, result) => {
    if (err) {
      console.log(err);
      return res.json({ status: "error" });
    }

    if (result.length > 0) {
      res.json({ status: "success", user: result[0] });
    } else {
      res.json({ status: "fail" });
    }
  });
});

// ================= ADMIN LOGIN =================
app.post("/admin-login", (req, res) => {
  const { username, password } = req.body;

  const sql = "SELECT * FROM admin WHERE username = ? AND password = ?";

  db.query(sql, [username, password], (err, result) => {
    if (err) {
      console.log(err);
      return res.json({ status: "error" });
    }

    if (result.length > 0) {
      res.json({ status: "success" });
    } else {
      res.json({ status: "fail" });
    }
  });
});

// ================= ADD PROJECT =================
app.post("/add-project", upload.single("image"), (req, res) => {
  const { name, price, description } = req.body;
  const image = req.file ? req.file.filename : null;

  const sql = "INSERT INTO projects (name, price, image, description) VALUES (?, ?, ?, ?)";

  db.query(sql, [name, price, image, description], (err, result) => {
    if (err) {
      console.log("Add Project Error:", err);
      return res.json({ status: "error" });
    }

    res.json({ status: "success" });
  });
});

// ================= GET PROJECTS =================
app.get("/projects", (req, res) => {
  const sql = "SELECT * FROM projects";

  db.query(sql, (err, result) => {
    if (err) {
      console.log(err);
      return res.json([]);
    }

    res.json(result);
  });
});

// ================= TEST =================
app.get("/test", (req, res) => {
  res.send("Server Working!");
});

// ================= DELETE PROJECT =================
app.delete("/delete-project/:id", (req, res) => {
  const id = req.params.id;

  // Step 1: get image name
  const sqlGet = "SELECT image FROM projects WHERE id = ?";

  db.query(sqlGet, [id], (err, result) => {
    if (err) {
      console.log(err);
      return res.json({ status: "error" });
    }

    if (result.length === 0) {
      return res.json({ status: "not_found" });
    }

    const imageName = result[0].image;

    // Step 2: delete from DB
    const sqlDelete = "DELETE FROM projects WHERE id = ?";

    db.query(sqlDelete, [id], (err) => {
      if (err) {
        console.log(err);
        return res.json({ status: "error" });
      }

      // Step 3: delete image file
      if (imageName) {
        const imagePath = path.join(__dirname, "uploads", imageName);

        fs.unlink(imagePath, (err) => {
          if (err) {
            console.log("Image delete warning:", err.message);
          }
        });
      }

      res.json({ status: "success" });
    });
  });
});
// ================= SAVE ORDER =================
app.post("/place-order", (req, res) => {
  const { name, mobile, address, cart, total } = req.body;

  const items = JSON.stringify(cart);

  const sql = "INSERT INTO orders (customer_name, mobile, address, items, total) VALUES (?, ?, ?, ?, ?)";

  db.query(sql, [name, mobile, address, items, total], (err) => {
    if (err) {
      console.log("Order Error:", err);
      return res.json({ status: "error" });
    }

    res.json({ status: "success" });
  });
});
// ================= GET ORDERS =================
app.get("/orders", (req, res) => {
  const sql = "SELECT * FROM orders ORDER BY id DESC";

  db.query(sql, (err, result) => {
    if (err) {
      console.log("Orders Error:", err);
      return res.json([]);
    }

    res.json(result);
  });
});
// ================= START SERVER =================
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});