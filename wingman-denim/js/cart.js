// Wingman Denim — logika keranjang belanja
// Disimpan di localStorage supaya isi keranjang tetap ada saat pindah halaman.

const CART_KEY = "wingman_cart";

function getCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Gagal membaca keranjang:", e);
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (e) {
    console.error("Gagal menyimpan keranjang:", e);
  }
  updateCartCount();
}

function addToCart(productId, qty = 1) {
  const cart = getCart();
  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ id: productId, qty });
  }
  saveCart(cart);
}

function removeFromCart(productId) {
  let cart = getCart();
  cart = cart.filter((item) => item.id !== productId);
  saveCart(cart);
}

function updateQty(productId, qty) {
  const cart = getCart();
  const item = cart.find((i) => i.id === productId);
  if (!item) return;
  if (qty <= 0) {
    removeFromCart(productId);
    return;
  }
  item.qty = qty;
  saveCart(cart);
}

function clearCart() {
  saveCart([]);
}

function getCartTotalCount() {
  return getCart().reduce((sum, item) => sum + item.qty, 0);
}

function getCartTotalPrice() {
  const cart = getCart();
  return cart.reduce((sum, item) => {
    const product = (typeof products !== "undefined")
      ? products.find((p) => p.id === item.id)
      : null;
    return product ? sum + product.price * item.qty : sum;
  }, 0);
}

function updateCartCount() {
  const el = document.getElementById("cart-count");
  if (el) el.textContent = getCartTotalCount();
}

document.addEventListener("DOMContentLoaded", updateCartCount);
