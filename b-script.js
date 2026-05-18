/* =========================
   API, Storage, and Demo Data
========================= */
const API_URL = "https://fakestoreapi.com/products";

const STORAGE_KEYS = {
  cart: "bootstrap_shop_cart",
  wishlist: "bootstrap_shop_wishlist",
  ui: "bootstrap_shop_ui_state",
  dark: "bootstrap_shop_dark_mode"
};

const fallbackProducts = [
  {
    id: 101,
    name: "Wireless Headphones",
    price: 2499,
    category: "electronics",
    img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop",
    rating: 4.6,
    description: "Comfortable wireless headphones with deep bass, long battery life, and quick pairing."
  },
  {
    id: 102,
    name: "Smart Watch",
    price: 3999,
    category: "electronics",
    img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop",
    rating: 4.4,
    description: "Track workouts, notifications, heart rate, and daily goals from your wrist."
  },
  {
    id: 103,
    name: "Classic T-Shirt",
    price: 799,
    category: "men's clothing",
    img: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&auto=format&fit=crop",
    rating: 4.2,
    description: "Soft cotton everyday T-shirt with a relaxed fit and durable stitching."
  },
  {
    id: 104,
    name: "Running Shoes",
    price: 2999,
    category: "fashion",
    img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop",
    rating: 4.8,
    description: "Lightweight shoes with cushioned support for walking, training, and daily wear."
  }
];

/* =========================
   App State
========================= */
let products = [];

const readStorage = (key, fallbackValue) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallbackValue;
  } catch (error) {
    localStorage.removeItem(key);
    return fallbackValue;
  }
};

let cart = readStorage(STORAGE_KEYS.cart, []);
let wishlist = readStorage(STORAGE_KEYS.wishlist, []);
let uiState = readStorage(STORAGE_KEYS.ui, {
  search: "",
  category: "all",
  sort: "",
  maxPrice: 0,
  visibleCount: 8
});

/* =========================
   HTML Elements
========================= */
const productList = document.getElementById("productList");
const cartBox = document.getElementById("cart");
const wishlistBox = document.getElementById("wishlist");
const totalBox = document.getElementById("total");
const searchInput = document.getElementById("search");
const categorySelect = document.getElementById("category");
const sortSelect = document.getElementById("sort");
const priceRange = document.getElementById("priceRange");
const priceValue = document.getElementById("priceValue");
const resultCount = document.getElementById("resultCount");
const loadMoreBtn = document.getElementById("loadMore");
const cartCount = document.getElementById("cartCount");
const wishlistCount = document.getElementById("wishlistCount");
const detailSection = document.getElementById("detailSection");
const productDetails = document.getElementById("productDetails");
const categoryMenu = document.getElementById("categoryMenu");
const checkoutForm = document.getElementById("checkoutForm");
const orderSummary = document.getElementById("orderSummary");

/* =========================
   Helpers
========================= */
const saveCart = () => localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
const saveWishlist = () => localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
const saveUiState = () => localStorage.setItem(STORAGE_KEYS.ui, JSON.stringify(uiState));
const formatPrice = (price) => `\u20B9${Math.round(price).toLocaleString("en-IN")}`;
const getCartTotal = () => cart.reduce((sum, item) => sum + item.price * item.qty, 0);

const getRealLifePrice = (product) => {
  const categoryPrices = {
    electronics: 1999,
    jewelery: 799,
    "men's clothing": 699,
    "women's clothing": 899,
    fashion: 999
  };

  const categoryPrice = categoryPrices[product.category] || 499;
  return Math.min(2000, Math.max(100, categoryPrice));
};

const toast = (message, type = "success") => {
  const toastEl = document.getElementById("toast");
  toastEl.textContent = message;
  toastEl.style.background = type === "error" ? "#dc3545" : "#198754";
  toastEl.style.display = "block";

  setTimeout(() => {
    toastEl.style.display = "none";
  }, 1800);
};

const stars = (rating = 0) => {
  const fullStars = Math.round(rating);
  return Array.from({ length: 5 }, (_, index) => {
    const icon = index < fullStars ? "fa-solid" : "fa-regular";
    return `<i class="${icon} fa-star text-warning"></i>`;
  }).join("");
};

const normalizeProduct = (product) => ({
  id: Number(product.id),
  name: product.title || product.name,
  price: getRealLifePrice(product),
  category: product.category || "general",
  img: product.image || product.img,
  rating: Number(product.rating?.rate || product.rating || 0),
  description: product.description || "A quality product selected for everyday shopping needs."
});

/* =========================
   Loading and Filters
========================= */
const showLoading = () => {
  productList.innerHTML = `
    <div class="col-12">
      <div class="text-center py-5">
        <div class="spinner-border text-primary" role="status"></div>
        <p class="text-secondary mt-3 mb-0">Loading products...</p>
      </div>
    </div>
  `;
};

const configurePriceRange = () => {
  const maxPrice = Math.ceil(Math.max(...products.map(({ price }) => price), 1000));
  priceRange.min = 0;
  priceRange.max = maxPrice;

  if (!uiState.maxPrice || uiState.maxPrice > maxPrice) {
    uiState.maxPrice = maxPrice;
  }
};

const syncControls = () => {
  searchInput.value = uiState.search || "";
  categorySelect.value = uiState.category || "all";
  sortSelect.value = uiState.sort || "";
  priceRange.value = uiState.maxPrice || priceRange.max;
  priceValue.textContent = Number(priceRange.value) >= Number(priceRange.max)
    ? "All"
    : formatPrice(Number(priceRange.value));
};

const getFilteredProducts = () => {
  const searchText = uiState.search.toLowerCase();
  let filtered = [...products];

  if (searchText) filtered = filtered.filter(({ name }) => name.toLowerCase().includes(searchText));
  if (uiState.category !== "all") filtered = filtered.filter(({ category }) => category === uiState.category);

  filtered = filtered.filter(({ price }) => price <= Number(uiState.maxPrice));

  if (uiState.sort === "low") filtered.sort((a, b) => a.price - b.price);
  if (uiState.sort === "high") filtered.sort((a, b) => b.price - a.price);

  return filtered;
};

const applyFilterState = () => {
  uiState = {
    ...uiState,
    search: searchInput.value.trim(),
    category: categorySelect.value,
    sort: sortSelect.value,
    maxPrice: Number(priceRange.value),
    visibleCount: 8
  };

  priceValue.textContent = Number(priceRange.value) >= Number(priceRange.max)
    ? "All"
    : formatPrice(Number(priceRange.value));

  saveUiState();
  renderCategories();
  renderProducts();
};

/* =========================
   Render UI
========================= */
const renderCategories = () => {
  const categories = ["all", ...new Set(products.map(({ category }) => category))];

  if (!categories.includes(uiState.category)) uiState.category = "all";

  categorySelect.innerHTML = categories.map((category) => `
    <option value="${category}" ${uiState.category === category ? "selected" : ""}>
      ${category === "all" ? "All" : category}
    </option>
  `).join("");

  categoryMenu.innerHTML = categories.map((category) => `
    <button class="btn btn-sm ${uiState.category === category ? "btn-primary" : "btn-outline-primary"} category-pill"
      data-category="${category}" type="button">
      ${category === "all" ? "All Products" : category}
    </button>
  `).join("");
};

const renderProducts = () => {
  const filteredProducts = getFilteredProducts();
  const visibleProducts = filteredProducts.slice(0, uiState.visibleCount);

  resultCount.textContent = `${filteredProducts.length} product${filteredProducts.length === 1 ? "" : "s"} found`;
  loadMoreBtn.classList.toggle("d-none", visibleProducts.length >= filteredProducts.length);

  if (!visibleProducts.length) {
    productList.innerHTML = `
      <div class="col-12">
        <div class="alert alert-warning mb-0">No products found. Try a different search or filter.</div>
      </div>
    `;
    return;
  }

  productList.innerHTML = visibleProducts.map((product) => {
    const { id, name, price, img, rating, category } = product;
    const inWishlist = wishlist.some((item) => item.id === id);
    const wishClass = inWishlist ? "btn-danger" : "btn-outline-danger";

    return `
      <div class="col-12 col-sm-6 col-lg-4 col-xl-3">
        <div class="card h-100 shadow-sm">
          <img src="${img}" class="card-img-top bg-white p-3 product-img product-open" alt="${name}" data-id="${id}">
          <div class="card-body d-flex flex-column">
            <span class="badge text-bg-light text-capitalize align-self-start mb-2">${category}</span>
            <h2 class="h6 card-title product-open" data-id="${id}">${name}</h2>
            <div class="small mb-2">${stars(rating)} <span class="text-secondary">${rating || "New"}</span></div>
            <p class="fw-bold mb-3">${formatPrice(price)}</p>
            <div class="mt-auto d-flex gap-2">
              <button class="btn btn-primary btn-sm flex-grow-1 addBtn" data-id="${id}" type="button">
                <i class="fa-solid fa-cart-plus"></i> Add
              </button>
              <button class="btn ${wishClass} btn-sm wishBtn" data-id="${id}" type="button">
                <i class="fa-solid fa-heart"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join("");
};

const renderProductDetails = (id) => {
  const product = products.find((item) => item.id === id);
  if (!product) return;

  productDetails.innerHTML = `
    <div class="row g-4">
      <div class="col-12 col-lg-5">
        <img id="mainGalleryImage" src="${product.img}" class="img-fluid bg-white border rounded p-3 detail-img w-100" alt="${product.name}">
        <div class="d-flex gap-2 mt-2">
          ${[1, 2, 3].map(() => `
            <button class="btn btn-outline-secondary p-1 gallery-thumb" data-image="${product.img}" type="button">
              <img src="${product.img}" class="img-thumbnail" alt="${product.name}">
            </button>
          `).join("")}
        </div>
      </div>
      <div class="col-12 col-lg-7">
        <span class="badge text-bg-light text-capitalize mb-2">${product.category}</span>
        <h3>${product.name}</h3>
        <div class="mb-2">${stars(product.rating)} <span class="text-secondary">${product.rating || "New"}</span></div>
        <h4>${formatPrice(product.price)}</h4>
        <p>${product.description}</p>
        <div class="d-flex gap-2 flex-wrap">
          <button class="btn btn-primary addBtn" data-id="${product.id}" type="button">
            <i class="fa-solid fa-cart-plus"></i> Add to Cart
          </button>
          <button class="btn btn-outline-danger wishBtn" data-id="${product.id}" type="button">
            <i class="fa-solid fa-heart"></i> Wishlist
          </button>
        </div>
      </div>
    </div>
  `;

  detailSection.classList.remove("d-none");
  detailSection.scrollIntoView({ behavior: "smooth", block: "start" });
};

const updateCounts = () => {
  cartCount.textContent = cart.reduce((sum, item) => sum + item.qty, 0);
  wishlistCount.textContent = wishlist.length;
};

const renderCart = () => {
  updateCounts();
  renderOrderSummary();

  if (!cart.length) {
    cartBox.innerHTML = `<div class="alert alert-secondary mb-0">Your cart is empty.</div>`;
    totalBox.textContent = `Total: ${formatPrice(0)}`;
    return;
  }

  cartBox.innerHTML = `
    <div class="list-group list-group-flush">
      ${cart.map(({ id, name, price, qty }) => `
        <div class="list-group-item px-0 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2">
          <div>
            <strong>${name}</strong>
            <div class="small text-secondary">${formatPrice(price)} each</div>
          </div>
          <div class="btn-group btn-group-sm" role="group">
            <button class="btn btn-outline-secondary qty" data-id="${id}" data-type="dec" type="button">-</button>
            <span class="btn btn-outline-secondary disabled">${qty}</span>
            <button class="btn btn-outline-secondary qty" data-id="${id}" data-type="inc" type="button">+</button>
          </div>
          <div class="d-flex align-items-center gap-2">
            <strong>${formatPrice(price * qty)}</strong>
            <button class="btn btn-outline-danger btn-sm remove" data-id="${id}" type="button">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
        </div>
      `).join("")}
    </div>
  `;

  totalBox.textContent = `Total: ${formatPrice(getCartTotal())}`;
};

const renderWishlist = () => {
  updateCounts();

  if (!wishlist.length) {
    wishlistBox.innerHTML = `<div class="alert alert-secondary mb-0">Your wishlist is empty.</div>`;
    return;
  }

  wishlistBox.innerHTML = `
    <div class="list-group list-group-flush">
      ${wishlist.map(({ id, name, price }) => `
        <div class="list-group-item px-0 d-flex justify-content-between align-items-center gap-2">
          <div>
            <strong>${name}</strong>
            <div class="small text-secondary">${formatPrice(price)}</div>
          </div>
          <div class="btn-group btn-group-sm">
            <button class="btn btn-primary addBtn" data-id="${id}" type="button">
              <i class="fa-solid fa-cart-plus"></i>
            </button>
            <button class="btn btn-outline-danger removeWish" data-id="${id}" type="button">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
        </div>
      `).join("")}
    </div>
  `;
};

const renderOrderSummary = () => {
  if (!cart.length) {
    orderSummary.innerHTML = `<p class="mb-0">Add products to see your order summary.</p>`;
    return;
  }

  orderSummary.innerHTML = `
    ${cart.map(({ name, qty, price }) => `
      <div class="d-flex justify-content-between gap-3 mb-2">
        <span>${name} x ${qty}</span>
        <strong>${formatPrice(price * qty)}</strong>
      </div>
    `).join("")}
    <hr>
    <div class="d-flex justify-content-between">
      <strong>Total</strong>
      <strong>${formatPrice(getCartTotal())}</strong>
    </div>
  `;
};

/* =========================
   Cart, Wishlist, Checkout Actions
========================= */
const addToCart = (id) => {
  const product = products.find((item) => item.id === id);
  if (!product) return;

  const existingItem = cart.find((item) => item.id === id);
  if (existingItem) existingItem.qty += 1;
  else cart.push({ ...product, qty: 1 });

  saveCart();
  renderCart();
  toast("Added to cart");
};

const updateQty = (id, type) => {
  const item = cart.find((cartItem) => cartItem.id === id);
  if (!item) return;

  item.qty += type === "inc" ? 1 : -1;
  if (item.qty <= 0) cart = cart.filter((cartItem) => cartItem.id !== id);

  saveCart();
  renderCart();
};

const removeFromCart = (id) => {
  cart = cart.filter((item) => item.id !== id);
  saveCart();
  renderCart();
  toast("Removed from cart");
};

const toggleWishlist = (id) => {
  const product = products.find((item) => item.id === id);
  if (!product) return;

  if (wishlist.some((item) => item.id === id)) {
    wishlist = wishlist.filter((item) => item.id !== id);
    toast("Removed from wishlist");
  } else {
    wishlist.push(product);
    toast("Added to wishlist");
  }

  saveWishlist();
  renderWishlist();
  renderProducts();
};

const validateCheckout = () => {
  const name = document.getElementById("customerName");
  const phone = document.getElementById("phone");
  const address = document.getElementById("address");
  const payment = document.getElementById("payment");

  const isNameValid = name.value.trim().length >= 2;
  const isPhoneValid = /^[6-9]\d{9}$/.test(phone.value.trim());
  const isAddressValid = address.value.trim().length >= 8;
  const isPaymentValid = Boolean(payment.value);

  name.classList.toggle("is-invalid", !isNameValid);
  phone.classList.toggle("is-invalid", !isPhoneValid);
  address.classList.toggle("is-invalid", !isAddressValid);
  payment.classList.toggle("is-invalid", !isPaymentValid);

  return isNameValid && isPhoneValid && isAddressValid && isPaymentValid;
};

const placeOrder = () => {
  if (!cart.length) {
    toast("Your cart is empty", "error");
    return;
  }

  if (!validateCheckout()) {
    toast("Please fix checkout details", "error");
    return;
  }

  const total = formatPrice(getCartTotal());
  cart = [];
  saveCart();
  renderCart();
  checkoutForm.reset();
  toast(`Order placed successfully. Total ${total}`);
};

/* =========================
   Fetch Products and Start App
========================= */
const loadProducts = async () => {
  showLoading();

  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("Unable to fetch products");

    const data = await response.json();
    products = data.map(normalizeProduct);
  } catch (error) {
    products = fallbackProducts.map(normalizeProduct);
    toast("Showing demo products because the API is unavailable", "error");
  }

  configurePriceRange();
  renderCategories();
  syncControls();
  renderProducts();
  renderCart();
  renderWishlist();
};

/* =========================
   Events
========================= */
document.addEventListener("click", (event) => {
  const addBtn = event.target.closest(".addBtn");
  const wishBtn = event.target.closest(".wishBtn");
  const productOpen = event.target.closest(".product-open");
  const qtyBtn = event.target.closest(".qty");
  const removeBtn = event.target.closest(".remove");
  const removeWishBtn = event.target.closest(".removeWish");
  const categoryPill = event.target.closest(".category-pill");
  const galleryThumb = event.target.closest(".gallery-thumb");

  if (addBtn) addToCart(Number(addBtn.dataset.id));
  if (wishBtn) toggleWishlist(Number(wishBtn.dataset.id));
  if (productOpen) renderProductDetails(Number(productOpen.dataset.id));
  if (qtyBtn) updateQty(Number(qtyBtn.dataset.id), qtyBtn.dataset.type);
  if (removeBtn) removeFromCart(Number(removeBtn.dataset.id));
  if (removeWishBtn) toggleWishlist(Number(removeWishBtn.dataset.id));

  if (categoryPill) {
    uiState.category = categoryPill.dataset.category;
    categorySelect.value = uiState.category;
    applyFilterState();
  }

  if (galleryThumb) {
    const mainImage = document.getElementById("mainGalleryImage");
    if (mainImage) mainImage.src = galleryThumb.dataset.image;
  }
});

document.getElementById("clearCart").addEventListener("click", () => {
  cart = [];
  saveCart();
  renderCart();
  toast("Cart cleared");
});

document.getElementById("closeDetails").addEventListener("click", () => {
  detailSection.classList.add("d-none");
});

document.getElementById("loadMore").addEventListener("click", () => {
  uiState.visibleCount += 4;
  saveUiState();
  renderProducts();
});

document.getElementById("resetFilters").addEventListener("click", () => {
  uiState = {
    search: "",
    category: "all",
    sort: "",
    maxPrice: Number(priceRange.max),
    visibleCount: 8
  };

  syncControls();
  saveUiState();
  renderCategories();
  renderProducts();
});

document.getElementById("cartNav").addEventListener("click", () => {
  document.getElementById("cartSection").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("wishlistNav").addEventListener("click", () => {
  document.getElementById("wishlistSection").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("darkModeBtn").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem(STORAGE_KEYS.dark, document.body.classList.contains("dark") ? "true" : "false");
});

[searchInput, categorySelect, sortSelect, priceRange].forEach((element) => {
  element.addEventListener("input", applyFilterState);
});

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  placeOrder();
});

if (localStorage.getItem(STORAGE_KEYS.dark) === "true") {
  document.body.classList.add("dark");
}

loadProducts();
