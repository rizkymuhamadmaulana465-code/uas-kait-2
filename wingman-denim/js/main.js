// Wingman Denim — logika utama (katalog, modal, checkout)

function formatRupiah(num) {
  return "Rp" + num.toLocaleString("id-ID");
}

// ---------- HALAMAN KATALOG ----------
function initCatalogPage() {
  const grid = document.getElementById("product-list");
  if (!grid) return; // bukan halaman katalog

  const searchInput = document.getElementById("search-input");
  const categoryFilter = document.getElementById("category-filter");
  const priceFilter = document.getElementById("price-filter");
  const modal = document.getElementById("product-modal");
  const closeBtn = modal.querySelector(".close");
  const addBtn = document.getElementById("add-to-cart-btn");

  let currentModalProduct = null;

  function matchesPrice(price, range) {
    if (!range) return true;
    if (range === "300000+") return price >= 300000;
    // NOTE: harga produk sebenarnya dalam skala jutaan (denim premium),
    // filter di bawah disesuaikan ke skala tersebut.
    const [min, max] = range.split("-").map(Number);
    return price >= min && price <= max;
  }

  function renderProducts() {
    const term = (searchInput.value || "").toLowerCase().trim();
    const category = categoryFilter.value;
    const priceRange = priceFilter.value;

    const filtered = products.filter((p) => {
      const matchTerm = p.name.toLowerCase().includes(term);
      const matchCategory = !category || p.category === category;
      const matchPrice = matchesPrice(p.price, priceRange);
      return matchTerm && matchCategory && matchPrice;
    });

    grid.innerHTML = "";

    if (filtered.length === 0) {
      grid.innerHTML = `<p class="empty-state">Tidak ada model yang cocok dengan pencarianmu. Coba kata kunci atau filter lain.</p>`;
      return;
    }

    filtered.forEach((p) => {
      const card = document.createElement("div");
      card.className = "product-card";
      card.dataset.id = p.id;
      card.innerHTML = `
        <img src="${p.image}" alt="Wingman Denim ${p.name}" loading="lazy" />
        <div class="info">
          <span class="lot-tag">${p.lot}</span>
          <h3>${p.name}</h3>
          <p class="spec">${p.weight}oz &middot; ${p.category === "japan" ? "Kain Jepang" : "Selvedge Indonesia"}</p>
          <p class="price">${formatRupiah(p.price)}</p>
        </div>
      `;
      card.addEventListener("click", () => openModal(p.id));
      grid.appendChild(card);
    });
  }

  function openModal(id) {
    const p = products.find((prod) => prod.id === id);
    if (!p) return;
    currentModalProduct = p;
    document.getElementById("modal-image").src = p.image;
    document.getElementById("modal-image").alt = "Wingman Denim " + p.name;
    document.getElementById("modal-name").textContent = p.name;
    document.getElementById("modal-category").textContent =
      `${p.lot} · ${p.weight}oz · ${p.category === "japan" ? "Kain Jepang" : "Selvedge Indonesia"}`;
    document.getElementById("modal-price").textContent = formatRupiah(p.price);
    document.getElementById("modal-desc").textContent = p.desc;
    modal.style.display = "block";
  }

  function closeModal() {
    modal.style.display = "none";
    currentModalProduct = null;
  }

  closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  addBtn.addEventListener("click", () => {
    if (!currentModalProduct) return;
    addToCart(currentModalProduct.id, 1);
    addBtn.textContent = "Ditambahkan ✓";
    setTimeout(() => (addBtn.textContent = "Tambah ke Keranjang"), 1200);
  });

  searchInput.addEventListener("input", renderProducts);
  categoryFilter.addEventListener("change", renderProducts);
  priceFilter.addEventListener("change", renderProducts);

  renderProducts();
}

// ---------- HALAMAN CHECKOUT ----------
function initCheckoutPage() {
  const cartItemsEl = document.getElementById("cart-items");
  if (!cartItemsEl) return; // bukan halaman checkout

  const totalEl = document.getElementById("total-price");
  const form = document.getElementById("checkout-form");

  function renderCart() {
    const cart = getCart();

    if (cart.length === 0) {
      cartItemsEl.innerHTML = `<p class="empty-state">Keranjangmu masih kosong. <a href="catalog.html">Lihat katalog</a> untuk mulai belanja.</p>`;
      totalEl.textContent = "Total: Rp0";
      if (form) {
        form.querySelector("button[type='submit']").disabled = true;
      }
      return;
    }

    if (form) form.querySelector("button[type='submit']").disabled = false;

    cartItemsEl.innerHTML = "";
    cart.forEach((item) => {
      const product = products.find((p) => p.id === item.id);
      if (!product) return;
      const row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML = `
        <img src="${product.image}" alt="Wingman Denim ${product.name}" class="cart-item-img" />
        <div class="cart-item-info">
          <strong>${product.name}</strong>
          <span class="spec">${product.weight}oz &middot; ${formatRupiah(product.price)}</span>
        </div>
        <div class="qty-control">
          <button type="button" class="qty-btn" data-action="dec" aria-label="Kurangi jumlah">−</button>
          <span class="qty-value">${item.qty}</span>
          <button type="button" class="qty-btn" data-action="inc" aria-label="Tambah jumlah">+</button>
        </div>
        <div class="cart-item-subtotal">${formatRupiah(product.price * item.qty)}</div>
        <button type="button" class="remove-btn" data-action="remove" aria-label="Hapus dari keranjang">&times;</button>
      `;
      row.querySelector('[data-action="dec"]').addEventListener("click", () => {
        updateQty(product.id, item.qty - 1);
        renderCart();
      });
      row.querySelector('[data-action="inc"]').addEventListener("click", () => {
        updateQty(product.id, item.qty + 1);
        renderCart();
      });
      row.querySelector('[data-action="remove"]').addEventListener("click", () => {
        removeFromCart(product.id);
        renderCart();
      });
      cartItemsEl.appendChild(row);
    });

    totalEl.textContent = "Total: " + formatRupiah(getCartTotalPrice());
  }

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (getCart().length === 0) return;

      const data = new FormData(form);
      const name = data.get("name");
      const payment = data.get("payment");

      // Simulasi proses pembayaran (dummy, tidak ada gateway sungguhan).
      alert(
        `Terima kasih, ${name}! Pesananmu senilai ${formatRupiah(getCartTotalPrice())} ` +
        `sedang diproses melalui ${payment.toUpperCase()} (simulasi). ` +
        `Kamu akan menerima email konfirmasi setelah pembayaran dummy ini "berhasil".`
      );

      clearCart();
      form.reset();
      renderCart();
    });
  }

  renderCart();
}

document.addEventListener("DOMContentLoaded", () => {
  initCatalogPage();
  initCheckoutPage();
});
