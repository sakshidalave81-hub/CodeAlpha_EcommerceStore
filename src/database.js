const Database = require("better-sqlite3");
const path = require("path");

const db = new Database(path.join(__dirname, "..", "ecommerce.db"));
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    price REAL NOT NULL CHECK(price >= 0),
    category TEXT NOT NULL,
    image TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    total_amount REAL NOT NULL,
    status TEXT NOT NULL DEFAULT 'Placed',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_id INTEGER,
    product_name TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price REAL NOT NULL,
    FOREIGN KEY(order_id) REFERENCES orders(id),
    FOREIGN KEY(product_id) REFERENCES products(id)
  );
`);

const count = db.prepare("SELECT COUNT(*) AS count FROM products").get().count;
if (count === 0) {
  const insert = db.prepare(
    "INSERT INTO products (name, description, price, category, image) VALUES (?, ?, ?, ?, ?)"
  );
  const products = [
    ["Classic White Sneakers", "Comfortable everyday sneakers with a clean, minimal look.", 1299, "Footwear", "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700"],
    ["Everyday Backpack", "A lightweight backpack with space for your daily essentials.", 899, "Accessories", "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700"],
    ["Wireless Headphones", "Enjoy your favourite music with comfortable over-ear headphones.", 1799, "Electronics", "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700"],
    ["Minimal Wrist Watch", "A simple everyday watch with a timeless design.", 1499, "Accessories", "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700"],
    ["Ceramic Coffee Mug", "A reusable ceramic mug for coffee, tea and more.", 299, "Home", "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=700"],
    ["Cotton Tote Bag", "A reusable tote bag for shopping, college and everyday use.", 399, "Accessories", "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=700"]
  ];
  const insertMany = db.transaction(rows => rows.forEach(row => insert.run(...row)));
  insertMany(products);
}

module.exports = db;