# ShopEase – CodeAlpha Task 1: Simple E-commerce Store

A beginner-friendly full-stack e-commerce demonstration built with HTML, CSS, JavaScript, Node.js, Express.js and SQLite.

## Features

- Responsive home page and product listing
- Product categories and product detail view
- Shopping cart with quantity controls
- User registration and login
- Password hashing using bcryptjs
- Session-based authentication
- Order processing and order history API
- SQLite database for users, products, orders and order items
- Server-side price calculation during checkout

## Technology

- Frontend: HTML5, CSS3, Vanilla JavaScript
- Backend: Node.js and Express.js
- Database: SQLite using better-sqlite3
- Authentication: express-session and bcryptjs

## Requirements

Install Node.js LTS from https://nodejs.org/. After installation, open Command Prompt and check:

```bash
node -v
npm -v
```

## Run on Windows

1. Extract the project ZIP file.
2. Open the extracted `CodeAlpha_EcommerceStore` folder.
3. Click the folder address bar in File Explorer, type `cmd`, and press Enter.
4. Install dependencies:

```bash
npm install
```

5. Optional: copy `.env.example` to `.env` and change `SESSION_SECRET` to a long random value.
6. Start the application:

```bash
npm start
```

7. Open this address in Chrome:

```text
http://localhost:3000
```

The SQLite database file `ecommerce.db` is created automatically when the server starts. Sample products are inserted automatically the first time.

## How to test

1. Browse the products and add an item to the bag.
2. Click Login, then Create account.
3. Register with your name, email and a password of at least 6 characters.
4. Add products to the bag and proceed to checkout.
5. Place an order. A confirmation message displays the order number.
6. The order is saved in the SQLite database.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/products` | Get all products |
| GET | `/api/products/:id` | Get one product |
| POST | `/api/register` | Register a user |
| POST | `/api/login` | Log in |
| GET | `/api/me` | Get current user |
| POST | `/api/logout` | Log out |
| POST | `/api/orders` | Place an order (login required) |
| GET | `/api/orders` | Get current user's orders (login required) |
| GET | `/api/health` | Check server status |

## GitHub upload

Create a public repository named:

`CodeAlpha_EcommerceStore`

Upload the project files and folders. Do not upload `node_modules`, `.env`, or the generated `ecommerce.db` file. The `.gitignore` file excludes these automatically when using Git.

## Important notes

- This is a learning/demo project. Checkout records an order but does not charge a payment method.
- The default Express session store is in-memory and is intended for local development, not production deployment.
- For a public production deployment, configure HTTPS, a persistent session store, CSRF protection, rate limiting, secure secrets and production-grade validation.
- Product photos are loaded from Unsplash and therefore require an internet connection.
