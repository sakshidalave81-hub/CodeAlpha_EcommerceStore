const state = { products: [], cart: JSON.parse(localStorage.getItem("shopease-cart") || "[]"), user: null, category: "All", authMode: "login" };
const $ = selector => document.querySelector(selector);
const money = amount => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);

async function api(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    credentials: "same-origin"
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Something went wrong.");
  return data;
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2500);
}

function saveCart() {
  localStorage.setItem("shopease-cart", JSON.stringify(state.cart));
  renderCart();
}

function renderProducts() {
  const categories = ["All", ...new Set(state.products.map(p => p.category))];
  $("#filters").innerHTML = categories.map(category =>
    `<button class="filter ${state.category === category ? "active" : ""}" data-category="${escapeHtml(category)}">${escapeHtml(category === "All" ? "All items" : category)}</button>`
  ).join("");

  const filtered = state.category === "All" ? state.products : state.products.filter(p => p.category === state.category);
  $("#productCount").textContent = `${filtered.length} items`;
  $("#productGrid").innerHTML = filtered.map(product => `
    <article class="product-card" data-product="${product.id}">
      <div class="product-image-wrap">
        <img class="product-image" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy">
        <button class="quick-add" data-add="${product.id}" aria-label="Add ${escapeHtml(product.name)} to bag">+</button>
      </div>
      <div class="product-meta"><span class="product-name">${escapeHtml(product.name)}</span><span class="product-price">${money(product.price)}</span></div>
      <div class="product-category">${escapeHtml(product.category)}</div>
    </article>`).join("");
}

function renderCart() {
  $("#cartCount").textContent = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const detailed = state.cart.map(item => ({ ...item, product: state.products.find(p => p.id === item.productId) })).filter(item => item.product);
  if (!detailed.length) {
    $("#cartItems").innerHTML = '<p class="empty-cart">Your bag is waiting for something lovely.</p>';
  } else {
    $("#cartItems").innerHTML = detailed.map(item => `
      <div class="cart-item">
        <img src="${escapeHtml(item.product.image)}" alt="">
        <div><strong>${escapeHtml(item.product.name)}</strong><small>${money(item.product.price)}</small>
          <div class="quantity"><button data-quantity="${item.productId}" data-change="-1">−</button><span>${item.quantity}</span><button data-quantity="${item.productId}" data-change="1">+</button></div>
          <button class="remove-item" data-remove="${item.productId}">Remove</button>
        </div><strong>${money(item.product.price * item.quantity)}</strong>
      </div>`).join("");
  }
  const total = detailed.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  $("#cartTotal").textContent = money(total);
}

function addToCart(id) {
  const existing = state.cart.find(item => item.productId === id);
  if (existing) existing.quantity = Math.min(20, existing.quantity + 1);
  else state.cart.push({ productId: id, quantity: 1 });
  saveCart();
  showToast("Added to your bag.");
}

function openOverlay() { $("#overlay").classList.add("show"); }
function closeAll() {
  $("#overlay").classList.remove("show");
  $("#cartDrawer").classList.remove("open");
  document.querySelectorAll(".modal").forEach(modal => modal.classList.remove("open"));
}
function openCart() {
  closeAll(); openOverlay(); $("#cartDrawer").classList.add("open");
}
function openModal(id) {
  closeAll(); openOverlay(); $(id).classList.add("open");
}
function updateAuthButton() {
  $("#authButton").textContent = state.user ? `Hi, ${state.user.name.split(" ")[0]}` : "Login";
}

function setAuthMode(mode) {
  state.authMode = mode;
  document.querySelectorAll(".auth-tabs button").forEach(button => button.classList.toggle("active", button.dataset.mode === mode));
  $("#nameField").classList.toggle("hidden", mode === "login");
  $("#nameField input").required = mode === "register";
  $("#authTitle").innerHTML = mode === "login" ? "Welcome back<span>.</span>" : "Create an account<span>.</span>";
  $("#authSubmit").innerHTML = mode === "login" ? "Login <span>→</span>" : "Create account <span>→</span>";
  $("#authMessage").textContent = "";
}

async function loadUser() {
  const data = await api("/api/me");
  state.user = data.user;
  updateAuthButton();
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function showProduct(id) {
  const product = state.products.find(p => p.id === id);
  if (!product) return;
  $("#productDetail").innerHTML = `
    <div class="detail-layout">
      <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">
      <div><p class="eyebrow">${escapeHtml(product.category)}</p><h2>${escapeHtml(product.name)}</h2>
      <div class="detail-price">${money(product.price)}</div>
      <p class="detail-description">${escapeHtml(product.description)}</p>
      <button class="primary-button full" data-add="${product.id}">Add to bag <span>+</span></button></div>
    </div>`;
  openModal("#productModal");
}

async function submitOrder() {
  if (!state.cart.length) return showToast("Your bag is empty.");
  if (!state.user) {
    closeAll(); setAuthMode("login"); openModal("#authModal");
    $("#authMessage").textContent = "Please log in before placing your order.";
    return;
  }
  try {
    const result = await api("/api/orders", {
      method: "POST",
      body: JSON.stringify({ items: state.cart })
    });
    state.cart = [];
    saveCart();
    closeAll();
    showToast(`Order #${result.orderId} placed! Total ${money(result.total)}.`);
  } catch (error) {
    showToast(error.message);
  }
}

document.addEventListener("click", async event => {
  const addButton = event.target.closest("[data-add]");
  if (addButton) {
    event.stopPropagation();
    addToCart(Number(addButton.dataset.add));
    if ($("#productModal").classList.contains("open")) closeAll();
    return;
  }
  const categoryButton = event.target.closest("[data-category]");
  if (categoryButton) {
    state.category = categoryButton.dataset.category;
    renderProducts();
    return;
  }
  const productCard = event.target.closest("[data-product]");
  if (productCard) { showProduct(Number(productCard.dataset.product)); return; }
  const quantityButton = event.target.closest("[data-quantity]");
  if (quantityButton) {
    const id = Number(quantityButton.dataset.quantity);
    const item = state.cart.find(row => row.productId === id);
    if (item) item.quantity = Math.max(1, Math.min(20, item.quantity + Number(quantityButton.dataset.change)));
    saveCart(); return;
  }
  const removeButton = event.target.closest("[data-remove]");
  if (removeButton) {
    state.cart = state.cart.filter(item => item.productId !== Number(removeButton.dataset.remove));
    saveCart(); return;
  }
  const modeButton = event.target.closest("[data-mode]");
  if (modeButton) { setAuthMode(modeButton.dataset.mode); return; }
  if (event.target.closest("[data-close]") || event.target.id === "overlay") { closeAll(); return; }
});

$("#cartButton").addEventListener("click", openCart);
$("#authButton").addEventListener("click", () => {
  if (state.user) {
    if (confirm("Do you want to log out?")) {
      api("/api/logout", { method: "POST" }).then(() => {
        state.user = null; updateAuthButton(); showToast("Logged out.");
      }).catch(error => showToast(error.message));
    }
  } else {
    setAuthMode("login"); openModal("#authModal");
  }
});
$("#checkoutButton").addEventListener("click", submitOrder);

$("#authForm").addEventListener("submit", async event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const payload = Object.fromEntries(form.entries());
  const endpoint = state.authMode === "login" ? "/api/login" : "/api/register";
  try {
    const result = await api(endpoint, { method: "POST", body: JSON.stringify(payload) });
    state.user = result.user;
    updateAuthButton();
    closeAll();
    event.currentTarget.reset();
    showToast(state.authMode === "login" ? "Welcome back!" : "Your account is ready!");
  } catch (error) {
    $("#authMessage").textContent = error.message;
  }
});

async function init() {
  $("#year").textContent = new Date().getFullYear();
  try {
    state.products = await api("/api/products");
    renderProducts();
    renderCart();
    await loadUser();
  } catch (error) {
    $("#productGrid").innerHTML = `<p>Could not load products. ${escapeHtml(error.message)}</p>`;
  }
}
init();