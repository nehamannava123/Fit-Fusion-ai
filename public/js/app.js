// Shared state, used by tryon.js and recommend.js too.
window.LoomState = {
  products: [],
  cart: [],   // array of product ids
  activeFilter: "all",
};

const CATEGORY_LABELS = {
  all: "All",
  top: "Tops",
  bottom: "Bottoms",
  dress: "Dresses",
  outerwear: "Outerwear",
  footwear: "Footwear",
  accessory: "Accessories",
};

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove("show"), 2200);
}

function fmtPrice(n) {
  return `$${n}`;
}

function productThumb(product, sizeClass) {
  return window.LoomShapes.renderShapeSVG(product.shape, product.colorHex, { className: sizeClass || "" });
}

/* ---------------- Catalog rendering ---------------- */

function renderFilters() {
  const wrap = document.getElementById("filters");
  const cats = ["all", ...new Set(window.LoomState.products.map((p) => p.category))];
  wrap.innerHTML = cats
    .map(
      (c) =>
        `<button data-cat="${c}" class="${c === window.LoomState.activeFilter ? "active" : ""}">${CATEGORY_LABELS[c] || c}</button>`
    )
    .join("");
  wrap.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.LoomState.activeFilter = btn.dataset.cat;
      renderFilters();
      renderGrid();
    });
  });
}

function renderGrid() {
  const grid = document.getElementById("product-grid");
  const filter = window.LoomState.activeFilter;
  const list =
    filter === "all"
      ? window.LoomState.products
      : window.LoomState.products.filter((p) => p.category === filter);

  document.getElementById("product-count").textContent = `${list.length} items`;

  grid.innerHTML = list
    .map(
      (p) => `
    <div class="card">
      <div class="thumb">${productThumb(p)}</div>
      <span class="no mono">No. ${p.id.split("-")[1] || "000"} · ${p.color}</span>
      <h3>${p.name}</h3>
      <div class="meta">
        <span class="price mono">${fmtPrice(p.price)}</span>
      </div>
      <div class="card-actions">
        <button class="add-cart" data-id="${p.id}">Add to cart</button>
        ${
          p.category !== "accessory"
            ? `<button class="primary try-on" data-id="${p.id}">Try it on</button>`
            : ""
        }
      </div>
    </div>`
    )
    .join("");

  grid.querySelectorAll(".add-cart").forEach((btn) =>
    btn.addEventListener("click", () => addToCart(btn.dataset.id))
  );
  grid.querySelectorAll(".try-on").forEach((btn) =>
    btn.addEventListener("click", () => {
      switchView("studio");
      window.LoomTryOn.addGarment(btn.dataset.id);
    })
  );
}

/* ---------------- Cart ---------------- */

function addToCart(id) {
  window.LoomState.cart.push(id);
  updateCartUI();
  const p = window.LoomState.products.find((x) => x.id === id);
  showToast(`${p ? p.name : "Item"} added to cart`);
}

function removeFromCart(index) {
  window.LoomState.cart.splice(index, 1);
  updateCartUI();
}

function updateCartUI() {
  const cart = window.LoomState.cart;
  document.getElementById("cart-count").textContent = cart.length;

  const itemsEl = document.getElementById("cart-items");
  if (cart.length === 0) {
    itemsEl.innerHTML = `<p class="empty-hint">Your cart is empty.</p>`;
  } else {
    itemsEl.innerHTML = cart
      .map((id, i) => {
        const p = window.LoomState.products.find((x) => x.id === id);
        if (!p) return "";
        return `
        <div class="cart-item">
          <div class="swatch">${productThumb(p)}</div>
          <div class="info">
            <h5>${p.name}</h5>
            <div class="row">
              <span class="mono">${fmtPrice(p.price)}</span>
              <button class="close-btn" style="font-size:16px" data-i="${i}">&times;</button>
            </div>
          </div>
        </div>`;
      })
      .join("");
    itemsEl.querySelectorAll("button[data-i]").forEach((btn) =>
      btn.addEventListener("click", () => removeFromCart(Number(btn.dataset.i)))
    );
  }

  const total = cart.reduce((sum, id) => {
    const p = window.LoomState.products.find((x) => x.id === id);
    return sum + (p ? p.price : 0);
  }, 0);
  document.getElementById("cart-total").textContent = fmtPrice(total);
}

/* ---------------- View switching ---------------- */

function switchView(view) {
  document.getElementById("view-shop").classList.toggle("hidden", view !== "shop");
  document.getElementById("view-studio").classList.toggle("hidden", view !== "studio");
  document.querySelectorAll(".main-nav button").forEach((btn) =>
    btn.classList.toggle("active", btn.dataset.view === view)
  );
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ---------------- Cart drawer ---------------- */

function initCartDrawer() {
  const drawer = document.getElementById("cart-drawer");
  const overlay = document.getElementById("overlay");
  document.getElementById("open-cart").addEventListener("click", () => {
    drawer.classList.add("open");
    overlay.classList.add("open");
  });
  const close = () => {
    drawer.classList.remove("open");
    overlay.classList.remove("open");
  };
  document.getElementById("close-cart").addEventListener("click", close);
  overlay.addEventListener("click", close);
  document.getElementById("checkout-btn").addEventListener("click", () => {
    if (window.LoomState.cart.length === 0) {
      showToast("Your cart is empty");
      return;
    }
    showToast("Order placed — this is a demo, no payment was charged.");
    window.LoomState.cart = [];
    updateCartUI();
    close();
  });
}

/* ---------------- Hero silhouette ---------------- */

function initHeroSilhouette() {
  const shapes = ["dress", "coat", "blouse", "jacket"];
  const colors = ["#A6462E", "#7C8B6F", "#B08D57", "#2E2C31"];
  const el = document.getElementById("hero-silhouette");
  let i = 0;
  const paint = () => {
    el.innerHTML = window.LoomShapes.renderShapeSVG(shapes[i % shapes.length], colors[i % colors.length]);
    i++;
  };
  paint();
  setInterval(paint, 3200);
}

/* ---------------- Nav ---------------- */

function initNav() {
  document.querySelectorAll(".main-nav button").forEach((btn) =>
    btn.addEventListener("click", () => switchView(btn.dataset.view))
  );
}

/* ---------------- Boot ---------------- */

async function boot() {
  const res = await fetch("/api/products");
  window.LoomState.products = await res.json();
  renderFilters();
  renderGrid();
  updateCartUI();
  initCartDrawer();
  initNav();
  initHeroSilhouette();
  window.LoomTryOn.init();
}

document.addEventListener("DOMContentLoaded", boot);
