const STORAGE_KEY = "neelamaa-store-v1";
const ADMIN_PIN = "2468";

const seedProducts = [
  {
    id: "p1",
    name: "Lotus Brass Diya Set",
    category: "Decor",
    price: 899,
    stock: 18,
    photo: "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?auto=format&fit=crop&w=700&q=80",
    description: "Hand-finished brass diya pair for festive corners.",
  },
  {
    id: "p2",
    name: "Ceramic Aroma Vase",
    category: "Vases",
    price: 1299,
    stock: 11,
    photo: "https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?auto=format&fit=crop&w=700&q=80",
    description: "Soft ceramic vase for dried flowers and table styling.",
  },
  {
    id: "p3",
    name: "Carved Wooden Tray",
    category: "Serveware",
    price: 749,
    stock: 25,
    photo: "https://images.unsplash.com/photo-1601979031925-424e53b6caaa?auto=format&fit=crop&w=700&q=80",
    description: "Decorative tray for coffee tables, candles, and gifts.",
  },
  {
    id: "p4",
    name: "Macrame Wall Hanging",
    category: "Wall Art",
    price: 1599,
    stock: 8,
    photo: "https://images.unsplash.com/photo-1522758971460-1d21eed7dc1d?auto=format&fit=crop&w=700&q=80",
    description: "Textured wall accent for bedrooms and entryways.",
  },
  {
    id: "p5",
    name: "Cushion Cover Pair",
    category: "Soft Decor",
    price: 649,
    stock: 32,
    photo: "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=700&q=80",
    description: "Two premium covers with warm handloom-inspired texture.",
  },
  {
    id: "p6",
    name: "Marble Candle Holder",
    category: "Decor",
    price: 999,
    stock: 14,
    photo: "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=700&q=80",
    description: "Solid candle holder with a polished natural finish.",
  },
];

let state = loadState();
let view = "shop";
let category = "All";
let search = "";
let editingProductId = null;

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return JSON.parse(saved);
  const initial = {
    products: seedProducts,
    customers: {},
    orders: [],
    session: null,
    cart: {},
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function money(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function icon(name) {
  const icons = {
    shop: "Home",
    orders: "Ord",
    profile: "Me",
    admin: "Admin",
    cart: "Cart",
  };
  return icons[name] || "*";
}

function toast(message) {
  const el = document.querySelector("#toast");
  el.textContent = message;
  el.classList.add("show");
  window.setTimeout(() => el.classList.remove("show"), 1800);
}

function currentCustomer() {
  if (!state.session || state.session.role !== "customer") return null;
  return state.customers[state.session.mobile] || null;
}

function cartCount() {
  return Object.values(state.cart).reduce((sum, qty) => sum + qty, 0);
}

function cartItems() {
  return Object.entries(state.cart)
    .map(([id, qty]) => {
      const product = state.products.find((item) => item.id === id);
      return product ? { product, qty } : null;
    })
    .filter(Boolean);
}

function cartTotal() {
  return cartItems().reduce((sum, item) => sum + item.product.price * item.qty, 0);
}

function render() {
  const app = document.querySelector("#app");
  if (!state.session) {
    app.innerHTML = phone(renderLogin());
    bindLogin();
    return;
  }

  if (state.session.role === "admin") {
    app.innerHTML = phone(renderAdmin());
    bindAdmin();
    return;
  }

  app.innerHTML = phone(renderCustomer());
  bindCustomer();
}

function phone(content) {
  return `<main class="phone">${content}</main>`;
}

function renderLogin() {
  return `
    <section class="login-wrap">
      <div class="brand-mark">
        <div class="logo">N</div>
        <div>
          <h1 class="brand-title">Neelamaa</h1>
          <span class="brand-subtitle">Decor that feels personal</span>
        </div>
      </div>
      <div class="login-panel">
        <h1>Shop beautiful pieces.</h1>
        <p>Login with your mobile number, or enter the admin PIN to manage products and orders.</p>
        <div class="tabs">
          <button class="tab active" data-login-tab="customer">Customer</button>
          <button class="tab" data-login-tab="admin">Admin</button>
        </div>
        <form id="customerLogin" class="stack">
          <input class="field" name="name" placeholder="Your name" required />
          <input class="field" name="mobile" inputmode="numeric" maxlength="10" placeholder="Mobile number" required />
          <textarea class="field" name="address" placeholder="Delivery address" required></textarea>
          <button class="primary-btn">Continue shopping</button>
        </form>
        <form id="adminLogin" class="stack" hidden>
          <input class="field" name="pin" inputmode="numeric" maxlength="4" placeholder="Admin PIN" required />
          <button class="primary-btn">Open admin</button>
          <p class="small-note">Prototype PIN: 2468</p>
        </form>
      </div>
    </section>
  `;
}

function renderCustomer() {
  const customer = currentCustomer();
  return `
    <section class="screen">
      ${renderTopbar(customer.name)}
      ${view === "shop" ? renderShop() : ""}
      ${view === "cart" ? renderCart() : ""}
      ${view === "orders" ? renderCustomerOrders() : ""}
      ${view === "profile" ? renderProfile(customer) : ""}
      ${renderCustomerNav()}
    </section>
  `;
}

function renderTopbar(name) {
  return `
    <header class="topbar">
      <div class="brand-mark">
        <div class="logo">N</div>
        <div>
          <h1 class="brand-title">Neelamaa</h1>
          <span class="brand-subtitle">Hi, ${escapeHtml(name)}</span>
        </div>
      </div>
      <button class="icon-btn" data-action="open-cart" aria-label="Open cart">
        ${icon("cart")}
        ${cartCount() ? `<span class="badge">${cartCount()}</span>` : ""}
      </button>
    </header>
  `;
}

function renderShop() {
  const categories = ["All", ...new Set(state.products.map((item) => item.category))];
  return `
    <div class="hero">
      <div>
        <h1>Neelamaa</h1>
        <p>Decorative pieces, gifts, and home accents delivered with cash on order.</p>
      </div>
    </div>
    <div class="search-row">
      <input class="field" id="search" placeholder="Search products" value="${escapeAttr(search)}" />
      <button class="icon-btn" data-action="clear-search" aria-label="Clear search">x</button>
    </div>
    <div class="category-strip">
      ${categories.map((item) => `<button class="chip ${item === category ? "active" : ""}" data-category="${escapeAttr(item)}">${escapeHtml(item)}</button>`).join("")}
    </div>
    <div id="productResults">
      ${renderProductResults()}
    </div>
  `;
}

function renderProductResults() {
  const products = state.products.filter((item) => {
    const byCategory = category === "All" || item.category === category;
    const bySearch = item.name.toLowerCase().includes(search.toLowerCase());
    return byCategory && bySearch;
  });

  return `
    <div class="section-head">
      <h2>Featured products</h2>
      <span class="brand-subtitle">${products.length} items</span>
    </div>
    <div class="grid">
      ${products.map(renderProductCard).join("") || `<div class="empty">No products found.</div>`}
    </div>
  `;
}

function renderProductCard(product) {
  return `
    <article class="product-card">
      <img class="product-img" src="${escapeAttr(product.photo)}" alt="${escapeAttr(product.name)}" />
      <div class="product-body">
        <h3 class="product-title">${escapeHtml(product.name)}</h3>
        <div class="product-meta">
          <span class="price">${money(product.price)}</span>
          <button class="tiny-btn" data-add="${product.id}" aria-label="Add ${escapeAttr(product.name)}">+</button>
        </div>
      </div>
    </article>
  `;
}

function renderCart() {
  const items = cartItems();
  return `
    <div class="section-head">
      <h2>Your cart</h2>
      <button class="link-btn" data-action="back-shop">Shop more</button>
    </div>
    <div class="panel">
      ${items.length ? items.map(renderCartLine).join("") : `<div class="empty">Your cart is empty.</div>`}
      ${items.length ? `
        <div class="total-row"><span>Total</span><strong>${money(cartTotal())}</strong></div>
        <button class="primary-btn" data-action="place-order">Place cash order</button>
        <p class="small-note">A reference number will be generated for cash tracking.</p>
      ` : ""}
    </div>
  `;
}

function renderCartLine({ product, qty }) {
  return `
    <div class="cart-line">
      <img class="thumb" src="${escapeAttr(product.photo)}" alt="${escapeAttr(product.name)}" />
      <div>
        <strong>${escapeHtml(product.name)}</strong>
        <div class="brand-subtitle">${money(product.price)} each</div>
      </div>
      <div class="qty">
        <button data-qty="${product.id}" data-delta="-1">-</button>
        <strong>${qty}</strong>
        <button data-qty="${product.id}" data-delta="1">+</button>
      </div>
    </div>
  `;
}

function renderCustomerOrders() {
  const customer = currentCustomer();
  const orders = state.orders.filter((order) => order.mobile === customer.mobile);
  return `
    <div class="section-head">
      <h2>My orders</h2>
      <span class="brand-subtitle">${orders.length} orders</span>
    </div>
    <div class="stack">
      ${orders.map(renderOrderCard).join("") || `<div class="panel empty">No orders yet.</div>`}
    </div>
  `;
}

function renderProfile(customer) {
  return `
    <div class="section-head">
      <h2>Profile</h2>
      <button class="link-btn" data-action="logout">Logout</button>
    </div>
    <form id="profileForm" class="panel stack">
      <input class="field" name="name" value="${escapeAttr(customer.name)}" placeholder="Name" required />
      <input class="field" name="mobile" value="${escapeAttr(customer.mobile)}" disabled />
      <textarea class="field" name="address" placeholder="Address" required>${escapeHtml(customer.address)}</textarea>
      <button class="primary-btn">Save profile</button>
    </form>
  `;
}

function renderCustomerNav() {
  const items = [
    ["shop", "Home", "shop"],
    ["cart", "Cart", "cart"],
    ["orders", "Orders", "orders"],
    ["profile", "Profile", "profile"],
  ];
  return `
    <nav class="bottom-nav">
      ${items.map(([id, label, iconName]) => `
        <button class="nav-item ${view === id ? "active" : ""}" data-view="${id}">
          <span>${icon(iconName)}</span><span>${label}</span>
        </button>
      `).join("")}
    </nav>
  `;
}

function renderAdmin() {
  const pending = state.orders.filter((order) => order.status === "Pending").length;
  const delivered = state.orders.filter((order) => order.status === "Delivered").length;
  const customers = Object.keys(state.customers).length;
  return `
    <section class="screen">
      <header class="topbar">
        <div class="brand-mark">
          <div class="logo">N</div>
          <div>
            <h1 class="brand-title">Neelamaa Admin</h1>
            <span class="brand-subtitle">Products, orders, customers</span>
          </div>
        </div>
        <button class="icon-btn" data-admin-action="logout" aria-label="Logout">Out</button>
      </header>

      <div class="admin-stat-grid">
        <div class="stat"><strong>${state.orders.length}</strong><span>Orders</span></div>
        <div class="stat"><strong>${pending}</strong><span>Pending</span></div>
        <div class="stat"><strong>${customers}</strong><span>Customers</span></div>
      </div>

      <div class="tabs">
        ${["products", "orders", "customers"].map((id) => `<button class="tab ${view === id ? "active" : ""}" data-admin-view="${id}">${title(id)}</button>`).join("")}
      </div>

      ${view === "products" ? renderAdminProducts() : ""}
      ${view === "orders" ? renderAdminOrders(delivered) : ""}
      ${view === "customers" ? renderAdminCustomers() : ""}
    </section>
  `;
}

function renderAdminProducts() {
  const product = state.products.find((item) => item.id === editingProductId) || {
    id: "",
    name: "",
    category: "",
    price: "",
    stock: "",
    photo: "",
    description: "",
  };
  return `
    <form id="productForm" class="panel stack">
      <h2>${editingProductId ? "Edit product" : "Add product"}</h2>
      <input type="hidden" name="id" value="${escapeAttr(product.id)}" />
      <input class="field" name="name" placeholder="Product name" value="${escapeAttr(product.name)}" required />
      <div class="row">
        <input class="field" name="category" placeholder="Category" value="${escapeAttr(product.category)}" required />
        <input class="field" name="price" inputmode="numeric" placeholder="Price" value="${escapeAttr(product.price)}" required />
      </div>
      <input class="field" name="stock" inputmode="numeric" placeholder="Stock quantity" value="${escapeAttr(product.stock)}" required />
      <input class="field" name="photo" placeholder="Photo URL" value="${escapeAttr(product.photo)}" required />
      <textarea class="field" name="description" placeholder="Short description">${escapeHtml(product.description)}</textarea>
      <div class="row">
        <button class="primary-btn">${editingProductId ? "Update product" : "Add product"}</button>
        <button type="button" class="secondary-btn" data-admin-action="new-product">Clear</button>
      </div>
    </form>
    <div class="section-head"><h2>Product list</h2><span class="brand-subtitle">${state.products.length} items</span></div>
    <div class="stack">
      ${state.products.map(renderAdminProductCard).join("")}
    </div>
  `;
}

function renderAdminProductCard(product) {
  return `
    <article class="admin-card">
      <img src="${escapeAttr(product.photo)}" alt="${escapeAttr(product.name)}" />
      <div>
        <strong>${escapeHtml(product.name)}</strong>
        <div class="brand-subtitle">${escapeHtml(product.category)} | ${money(product.price)} | Stock ${product.stock}</div>
        <div class="admin-actions">
          <button class="mini dark" data-edit="${product.id}">Edit</button>
          <button class="mini rose" data-delete="${product.id}">Delete</button>
        </div>
      </div>
    </article>
  `;
}

function renderAdminOrders() {
  return `
    <div class="section-head"><h2>Orders</h2><span class="brand-subtitle">Cash orders</span></div>
    <div class="stack">
      ${state.orders.map(renderOrderCard).join("") || `<div class="panel empty">No orders yet.</div>`}
    </div>
  `;
}

function renderOrderCard(order) {
  const isAdmin = state.session.role === "admin";
  return `
    <article class="order-card panel">
      <div class="section-head" style="margin:0 0 6px">
        <div>
          <strong>${order.reference}</strong>
          <div class="brand-subtitle">${escapeHtml(order.name)} | ${escapeHtml(order.mobile)}</div>
        </div>
        <span class="status ${order.status.toLowerCase()}">${order.status}</span>
      </div>
      ${order.items.map((item) => `
        <div class="order-line">
          <img class="thumb" src="${escapeAttr(item.photo)}" alt="${escapeAttr(item.name)}" />
          <div><strong>${escapeHtml(item.name)}</strong><div class="brand-subtitle">Qty ${item.qty}</div></div>
          <strong>${money(item.price * item.qty)}</strong>
        </div>
      `).join("")}
      <div class="total-row"><span>Total</span><strong>${money(order.total)}</strong></div>
      <p class="small-note">${escapeHtml(order.address)}</p>
      ${isAdmin ? `
        <div class="row">
          <select class="select" data-status="${order.id}">
            ${["Pending", "Delivered", "Cancelled"].map((status) => `<option ${status === order.status ? "selected" : ""}>${status}</option>`).join("")}
          </select>
          <button class="secondary-btn" data-admin-action="copy-ref" data-ref="${order.reference}">Copy ref</button>
        </div>
      ` : ""}
    </article>
  `;
}

function renderAdminCustomers() {
  const customers = Object.values(state.customers);
  return `
    <div class="section-head"><h2>Customers</h2><span class="brand-subtitle">${customers.length} profiles</span></div>
    <div class="stack">
      ${customers.map(renderCustomerCard).join("") || `<div class="panel empty">No customer profiles yet.</div>`}
    </div>
  `;
}

function renderCustomerCard(customer) {
  const orders = state.orders.filter((order) => order.mobile === customer.mobile);
  const spent = orders.reduce((sum, order) => sum + order.total, 0);
  return `
    <article class="customer-card panel">
      <strong>${escapeHtml(customer.name)}</strong>
      <div class="brand-subtitle">${escapeHtml(customer.mobile)}</div>
      <p class="small-note">${escapeHtml(customer.address)}</p>
      <div class="row">
        <div class="stat"><strong>${orders.length}</strong><span>Orders</span></div>
        <div class="stat"><strong>${money(spent)}</strong><span>Total value</span></div>
      </div>
    </article>
  `;
}

function bindLogin() {
  document.querySelectorAll("[data-login-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      const isAdmin = button.dataset.loginTab === "admin";
      document.querySelector("#customerLogin").hidden = isAdmin;
      document.querySelector("#adminLogin").hidden = !isAdmin;
      document.querySelectorAll("[data-login-tab]").forEach((tab) => tab.classList.toggle("active", tab === button));
    });
  });

  document.querySelector("#customerLogin").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const mobile = data.mobile.replace(/\D/g, "");
    if (mobile.length !== 10) return toast("Enter a 10 digit mobile number");
    state.customers[mobile] = {
      name: data.name.trim(),
      mobile,
      address: data.address.trim(),
    };
    state.session = { role: "customer", mobile };
    view = "shop";
    saveState();
    render();
  });

  document.querySelector("#adminLogin").addEventListener("submit", (event) => {
    event.preventDefault();
    const pin = new FormData(event.currentTarget).get("pin");
    if (pin !== ADMIN_PIN) return toast("Wrong admin PIN");
    state.session = { role: "admin" };
    view = "products";
    saveState();
    render();
  });
}

function bindCustomer() {
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => {
      view = button.dataset.view;
      render();
    });
  });

  document.querySelector("[data-action='open-cart']")?.addEventListener("click", () => {
    view = "cart";
    render();
  });

  document.querySelector("[data-action='back-shop']")?.addEventListener("click", () => {
    view = "shop";
    render();
  });

  document.querySelector("[data-action='clear-search']")?.addEventListener("click", () => {
    search = "";
    render();
  });

  document.querySelector("#search")?.addEventListener("input", (event) => {
    search = event.target.value;
    document.querySelector("#productResults").innerHTML = renderProductResults();
    bindAddButtons();
  });

  document.querySelectorAll("[data-category]").forEach((button) => {
    button.addEventListener("click", () => {
      category = button.dataset.category;
      render();
    });
  });

  bindAddButtons();

  document.querySelectorAll("[data-qty]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.qty;
      const next = (state.cart[id] || 0) + Number(button.dataset.delta);
      if (next <= 0) delete state.cart[id];
      else state.cart[id] = next;
      saveState();
      render();
    });
  });

  document.querySelector("[data-action='place-order']")?.addEventListener("click", placeOrder);
  document.querySelector("[data-action='logout']")?.addEventListener("click", logout);

  document.querySelector("#profileForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const customer = currentCustomer();
    state.customers[customer.mobile] = {
      ...customer,
      name: data.name.trim(),
      address: data.address.trim(),
    };
    saveState();
    toast("Profile saved");
    render();
  });
}

function bindAddButtons() {
  document.querySelectorAll("[data-add]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.add;
      state.cart[id] = (state.cart[id] || 0) + 1;
      saveState();
      toast("Added to cart");
      render();
    });
  });
}

function bindAdmin() {
  document.querySelectorAll("[data-admin-view]").forEach((button) => {
    button.addEventListener("click", () => {
      view = button.dataset.adminView;
      render();
    });
  });

  document.querySelector("[data-admin-action='logout']")?.addEventListener("click", logout);
  document.querySelector("[data-admin-action='new-product']")?.addEventListener("click", () => {
    editingProductId = null;
    render();
  });

  document.querySelector("#productForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const product = {
      id: data.id || `p${Date.now()}`,
      name: data.name.trim(),
      category: data.category.trim(),
      price: Number(data.price),
      stock: Number(data.stock),
      photo: data.photo.trim(),
      description: data.description.trim(),
    };
    if (!product.price || product.price < 1) return toast("Enter a valid price");
    if (editingProductId) {
      state.products = state.products.map((item) => (item.id === editingProductId ? product : item));
      toast("Product updated");
    } else {
      state.products.unshift(product);
      toast("Product added");
    }
    editingProductId = null;
    saveState();
    render();
  });

  document.querySelectorAll("[data-edit]").forEach((button) => {
    button.addEventListener("click", () => {
      editingProductId = button.dataset.edit;
      render();
    });
  });

  document.querySelectorAll("[data-delete]").forEach((button) => {
    button.addEventListener("click", () => {
      state.products = state.products.filter((item) => item.id !== button.dataset.delete);
      saveState();
      toast("Product deleted");
      render();
    });
  });

  document.querySelectorAll("[data-status]").forEach((select) => {
    select.addEventListener("change", () => {
      state.orders = state.orders.map((order) =>
        order.id === select.dataset.status ? { ...order, status: select.value } : order
      );
      saveState();
      toast("Order status updated");
      render();
    });
  });

  document.querySelectorAll("[data-admin-action='copy-ref']").forEach((button) => {
    button.addEventListener("click", () => {
      navigator.clipboard?.writeText(button.dataset.ref);
      toast("Reference copied");
    });
  });
}

function placeOrder() {
  const customer = currentCustomer();
  const items = cartItems();
  if (!items.length) return toast("Cart is empty");
  const reference = `NEL-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
  const order = {
    id: `o${Date.now()}`,
    reference,
    name: customer.name,
    mobile: customer.mobile,
    address: customer.address,
    status: "Pending",
    total: cartTotal(),
    createdAt: new Date().toISOString(),
    items: items.map(({ product, qty }) => ({
      id: product.id,
      name: product.name,
      price: product.price,
      photo: product.photo,
      qty,
    })),
  };
  state.orders.unshift(order);
  state.cart = {};
  saveState();
  view = "orders";
  toast(`Order placed: ${reference}`);
  render();
}

function logout() {
  state.session = null;
  state.cart = {};
  editingProductId = null;
  view = "shop";
  saveState();
  render();
}

function title(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttr(value = "") {
  return escapeHtml(value);
}

render();
