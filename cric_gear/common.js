/* =========================================================
   CrickGear — shared helpers
   Uses localStorage so the cart and login session survive
   navigation between the separate .html pages. This needs a
   real browser (open the files directly, or serve them with
   any static server) — it will not persist inside a sandboxed
   in-chat preview.
   ========================================================= */

const STORAGE_KEYS = {
  users: "crickgear_users",
  currentUser: "crickgear_currentUser",
  cart: "crickgear_cart",
};

/* ---------- Safe storage wrapper ----------
   Some sandboxed preview environments deny access to localStorage
   entirely and throw a SecurityError as soon as it's touched. This
   wrapper catches that so the app never crashes — it just falls back
   to an in-memory store for that session. In a normal browser (after
   download, or on a real host) localStorage works as usual and the
   cart/login session persist across page loads. */
const memoryStore = {};
function safeGet(key){
  try {
    return localStorage.getItem(key);
  } catch (e) {
    return Object.prototype.hasOwnProperty.call(memoryStore, key) ? memoryStore[key] : null;
  }
}
function safeSet(key, value){
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    memoryStore[key] = value;
  }
}
function safeRemove(key){
  try {
    localStorage.removeItem(key);
  } catch (e) {
    delete memoryStore[key];
  }
}

function getUsers(){
  const raw = safeGet(STORAGE_KEYS.users);
  if (raw) return JSON.parse(raw);
  const seed = [{ name: "Demo User", email: "demo@crickgear.com", password: "demo123" }];
  safeSet(STORAGE_KEYS.users, JSON.stringify(seed));
  return seed;
}
function saveUsers(users){
  safeSet(STORAGE_KEYS.users, JSON.stringify(users));
}

function getCurrentUser(){
  const raw = safeGet(STORAGE_KEYS.currentUser);
  return raw ? JSON.parse(raw) : null;
}
function setCurrentUser(user){
  if (user) safeSet(STORAGE_KEYS.currentUser, JSON.stringify(user));
  else safeRemove(STORAGE_KEYS.currentUser);
}

function getCart(){
  const raw = safeGet(STORAGE_KEYS.cart);
  return raw ? JSON.parse(raw) : [];
}
function saveCart(cart){
  safeSet(STORAGE_KEYS.cart, JSON.stringify(cart));
}
function cartCount(){
  return getCart().reduce((sum, i) => sum + i.qty, 0);
}
function addToCart(id){
  const cart = getCart();
  const existing = cart.find(i => i.id === id);
  if (existing) existing.qty += 1;
  else cart.push({ id, qty: 1 });
  saveCart(cart);
  const badge = document.getElementById("cartBadge");
  if (badge){
    badge.textContent = cartCount();
    badge.classList.remove("pulse");
    void badge.offsetWidth; // restart animation
    badge.classList.add("pulse");
  }
}

/* ---------- Shared header wiring ---------- */
function initHeader(activePage){
  document.querySelectorAll(".nav-link[data-page]").forEach(link => {
    link.classList.toggle("active", link.dataset.page === activePage);
  });

  const badge = document.getElementById("cartBadge");
  if (badge) badge.textContent = cartCount();

  const chip = document.getElementById("userChip");
  const authLink = document.getElementById("navAuthLink");
  const user = getCurrentUser();

  if (user){
    if (chip) chip.textContent = "Hi, " + user.name.split(" ")[0];
    if (authLink){
      authLink.textContent = "Logout";
      authLink.setAttribute("href", "#");
      authLink.addEventListener("click", (e) => {
        e.preventDefault();
        setCurrentUser(null);
        window.location.href = "index.html";
      });
    }
  } else {
    if (chip) chip.textContent = "";
    if (authLink){
      authLink.textContent = "Login";
      authLink.setAttribute("href", "login.html");
    }
  }

  const hamburger = document.getElementById("hamburgerBtn");
  const nav = document.getElementById("mainNav");
  if (hamburger && nav){
    hamburger.addEventListener("click", () => nav.classList.toggle("open"));
  }
}

/* ---------- Validation helpers (shared by login & register) ---------- */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function setFieldState(fieldId, errorText){
  const field = document.getElementById(fieldId).closest(".field");
  const errorEl = document.getElementById("err-" + fieldId);
  if (errorText){
    field.classList.add("invalid");
    errorEl.textContent = errorText;
  } else {
    field.classList.remove("invalid");
    errorEl.textContent = "";
  }
}
function setFormMsg(id, type, text){
  const el = document.getElementById(id);
  el.className = "form-msg" + (type ? " " + type : "");
  el.textContent = text || "";
}
