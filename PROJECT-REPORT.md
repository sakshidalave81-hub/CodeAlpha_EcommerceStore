# CodeAlpha Internship – Task 1
## Simple E-commerce Store

### 1. Project objective
To develop a basic full-stack e-commerce website where users can browse products, view product details, add products to a shopping cart, create an account, log in and place sample orders.

### 2. Software and technologies
- Visual Studio Code (recommended editor)
- Node.js
- Express.js
- HTML, CSS and JavaScript
- SQLite database
- Google Chrome

### 3. Main modules
1. Home and product listing
2. Product details
3. Shopping cart
4. User registration and login
5. Order processing
6. Database management

### 4. Database tables
- `users`: stores customer name, email and hashed password.
- `products`: stores product name, description, price, category and image.
- `orders`: stores customer orders, total amount and status.
- `order_items`: stores the products and quantities included in each order.

### 5. Working
The frontend requests product data from Express API endpoints. The customer can add products to a cart. Registration and login are handled by the backend. Passwords are hashed before storage. During checkout, the backend reads the product prices from the database, calculates the total and saves the order and order items in SQLite.

### 6. Result
The project demonstrates the basic working of a full-stack e-commerce application with product listing, cart management, user authentication and order processing.

### 7. Future scope
- Payment gateway integration
- Admin dashboard
- Product search and sorting
- Product reviews and ratings
- Persistent session storage
- Deployment to a hosting platform
