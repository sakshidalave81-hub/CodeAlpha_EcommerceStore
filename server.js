require("dotenv").config();

const express = require("express");
const session = require("express-session");
const path = require("path");
const bcrypt = require("bcryptjs");
const db = require("./src/database");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: false }));
app.use(
  session({
    name: "codealpha.sid",
    secret: process.env.SESSION_SECRET || "development-secret-change-me",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      maxAge: 1000 * 60 * 60 * 4
    }
  })
);

app.use(express.static(path.join(__dirname, "public")));

function requireLogin(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({ message: "Please log in to continue." });
  }
  next();
}

function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Products
app.get("/api/products", (req, res) => {
  const products = db.prepare("SELECT id, name, description, price, category, image FROM products ORDER BY id").all();
  res.json(products);
});

app.get("/api/products/:id", (req, res) => {
  const product = db.prepare("SELECT id, name, description, price, category, image FROM products WHERE id = ?").get(Number(req.params.id));
  if (!product) return res.status(404).json({ message: "Product not found." });
  res.json(product);
});

// Authentication
app.post("/api/register", async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (name.length < 2 || name.length > 60) {
      return res.status(400).json({ message: "Name must be between 2 and 60 characters." });
    }
    if (!validEmail(email)) return res.status(400).json({ message: "Enter a valid email address." });
    if (password.length < 6) return res.status(400).json({ message: "Password must contain at least 6 characters." });

    const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
    if (existing) return res.status(409).json({ message: "An account with this email already exists." });

    const passwordHash = await bcrypt.hash(password, 10);
    const result = db.prepare("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)").run(name, email, passwordHash);
    req.session.user = { id: Number(result.lastInsertRowid), name, email };
    res.status(201).json({ message: "Account created successfully.", user: req.session.user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not create account." });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const user = db.prepare("SELECT id, name, email, password_hash FROM users WHERE email = ?").get(email);

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ message: "Incorrect email or password." });
    }

    req.session.user = { id: user.id, name: user.name, email: user.email };
    res.json({ message: "Logged in successfully.", user: req.session.user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not log in." });
  }
});

app.get("/api/me", (req, res) => {
  res.json({ user: req.session.user || null });
});

app.post("/api/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("codealpha.sid");
    res.json({ message: "Logged out." });
  });
});

// Orders: the server checks product prices from the database.
app.post("/api/orders", requireLogin, (req, res) => {
  const items = req.body.items;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Your cart is empty." });
  }

  try {
    const findProduct = db.prepare("SELECT id, name, price FROM products WHERE id = ?");
    const cleanItems = [];
    let total = 0;

    for (const item of items) {
      const productId = Number(item.productId);
      const quantity = Number(item.quantity);
      if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
        return res.status(400).json({ message: "Invalid cart item." });
      }
      const product = findProduct.get(productId);
      if (!product) return res.status(400).json({ message: "A product in your cart is unavailable." });
      cleanItems.push({ ...product, quantity });
      total += product.price * quantity;
    }

    const createOrder = db.transaction(() => {
      const orderResult = db.prepare("INSERT INTO orders (user_id, total_amount, status) VALUES (?, ?, ?)")
        .run(req.session.user.id, total, "Placed");
      const orderId = Number(orderResult.lastInsertRowid);
      const insertItem = db.prepare(
        "INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price) VALUES (?, ?, ?, ?, ?)"
      );
      for (const item of cleanItems) {
        insertItem.run(orderId, item.id, item.name, item.quantity, item.price);
      }
      return orderId;
    });

    const orderId = createOrder();
    res.status(201).json({ message: "Order placed successfully.", orderId, total });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not place your order." });
  }
});

app.get("/api/orders", requireLogin, (req, res) => {
  const orders = db.prepare(
    "SELECT id, total_amount, status, created_at FROM orders WHERE user_id = ? ORDER BY id DESC"
  ).all(req.session.user.id);

  const getItems = db.prepare(
    "SELECT product_name, quantity, unit_price FROM order_items WHERE order_id = ?"
  );
  res.json(orders.map(order => ({ ...order, items: getItems.all(order.id) })));
});

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => {
  console.log(`CodeAlpha E-commerce Store is running at http://localhost:${PORT}`);
});