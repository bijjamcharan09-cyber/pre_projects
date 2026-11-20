/* Shared product catalog data */
const DEFAULT_PRODUCTS = [
  { id:1, name:"English Willow Pro Bat", cat:"Bats", price:8999, icon:"🏏", desc:"Grade 1 willow, mid-swell profile for power hitters." },
  { id:2, name:"Kashmir Willow Trainer Bat", cat:"Bats", price:2499, icon:"🏏", desc:"Durable all-rounder bat, ideal for practice nets." },
  { id:3, name:"Match Leather Ball", cat:"Balls", price:699, icon:"🔴", desc:"Four-piece leather ball with hand-stitched seam." },
  { id:4, name:"Tennis Practice Ball (Pack of 6)", cat:"Balls", price:399, icon:"🔴", desc:"Soft-bounce set for backyard and turf practice." },
  { id:5, name:"Batting Gloves", cat:"Protection", price:1899, icon:"🧤", desc:"Sweat-wicking palm with reinforced finger guards." },
  { id:6, name:"Titanium Batting Pads", cat:"Protection", price:3299, icon:"🦵", desc:"Lightweight leg guards with triple-strap fit." },
  { id:7, name:"Stainless Steel Helmet", cat:"Protection", price:4599, icon:"🪖", desc:"Adjustable grille helmet, ICC specification." },
  { id:8, name:"Cricket Spikes", cat:"Footwear", price:3799, icon:"👟", desc:"Full-length spikes for pace and grip on turf." },
  { id:9, name:"Rubber Sole Trainers", cat:"Footwear", price:2199, icon:"👟", desc:"All-surface shoes for nets and indoor practice." },
  { id:10, name:"Kit Duffel Bag", cat:"Accessories", price:2999, icon:"🎒", desc:"Wheeled bag with dedicated bat and boot compartments." },
  { id:11, name:"Bat Grip Set", cat:"Accessories", price:249, icon:"🎗️", desc:"Pack of 3 tacky grips, cone and cutter included." },
  { id:12, name:"Stump & Bail Set", cat:"Accessories", price:1499, icon:"🥍", desc:"Regulation size ash stumps with spring bails." },
  { id:13, name:"Practice Cone Set", cat:"Accessories", price:799, icon:"🔵", desc:"Set of 6 agility cones for drills, warm-ups and field sessions." },
];

const STORAGE_KEY = "crickgear_products";

function isImageValue(value) {
  if (!value || typeof value !== "string") {
    return false;
  }
  return value.startsWith("data:image/") || value.startsWith("blob:") || /^https?:\/\//i.test(value);
}

function readProductsFromStorage() {
  try {
    if (typeof localStorage === "undefined") {
      return null;
    }
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : null;
  } catch (error) {
    console.warn("Unable to read catalog from storage:", error);
    return null;
  }
}

function saveProductsToStorage() {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(PRODUCTS));
    }
  } catch (error) {
    console.warn("Unable to save catalog to storage:", error);
  }
}

let PRODUCTS = readProductsFromStorage() || DEFAULT_PRODUCTS.slice();
const CATEGORIES = ["All", "Bats", "Balls", "Protection", "Footwear", "Accessories"];

function addProduct(product) {
  const rawIcon = String(product?.icon ?? "🛍️").trim();
  const newProduct = {
    id: product?.id ?? Date.now() + Math.floor(Math.random() * 1000),
    name: String(product?.name ?? "").trim(),
    cat: String(product?.cat ?? "").trim() || "Accessories",
    price: Number(product?.price ?? 0),
    icon: rawIcon || "🛍️",
    desc: String(product?.desc ?? "").trim() || "Custom product added by the user."
  };

  if (!newProduct.name || Number.isNaN(newProduct.price) || newProduct.price <= 0) {
    return null;
  }

  PRODUCTS.push(newProduct);
  saveProductsToStorage();

  if (!CATEGORIES.includes(newProduct.cat)) {
    CATEGORIES.push(newProduct.cat);
  }

  return newProduct;
}

function deleteProduct(productId) {
  const index = PRODUCTS.findIndex(product => product.id === Number(productId));

  if (index === -1) {
    return null;
  }

  const [removedProduct] = PRODUCTS.splice(index, 1);
  saveProductsToStorage();
  return removedProduct;
}

if (typeof window !== "undefined") {
  window.PRODUCTS = PRODUCTS;
  window.CATEGORIES = CATEGORIES;
  window.addProduct = addProduct;
  window.deleteProduct = deleteProduct;
}
