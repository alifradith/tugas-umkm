// DATA PRODUK
const produkData = [
    { id: 1, nama: "Kaos Polos Oversize", kategori: "pria", harga: 89000, emoji: "👕" },
    { id: 2, nama: "Kemeja Flanel Kotak", kategori: "pria", harga: 159000, emoji: "🟥" },
    { id: 3, nama: "Hoodie Premium", kategori: "pria", harga: 249000, emoji: "🧥" },
    { id: 4, nama: "Dress Bunga Elegan", kategori: "wanita", harga: 199000, emoji: "👗" },
    { id: 5, nama: "Blouse Pastel Soft", kategori: "wanita", harga: 139000, emoji: "🌸" },
    { id: 6, nama: "Cardigan Rajut", kategori: "wanita", harga: 179000, emoji: "🧶" },
    { id: 7, nama: "Rok Plisket Mini", kategori: "wanita", harga: 129000, emoji: "🌀" },
    { id: 8, nama: "Kaos Anak Lucu", kategori: "anak", harga: 59000, emoji: "🐻" },
    { id: 9, nama: "Setelan Anak Dino", kategori: "anak", harga: 99000, emoji: "🦕" },
    { id: 10, nama: "Jaket Bomber Pria", kategori: "pria", harga: 299000, emoji: "🫡" },
    { id: 11, nama: "Celana Kulot Wanita", kategori: "wanita", harga: 149000, emoji: "👖" },
    { id: 12, nama: "Dress Anak Renda", kategori: "anak", harga: 89000, emoji: "🎀" },
];

let cart = [];
let filterAktif = "semua";

// FORMAT RUPIAH
function formatRp(angka) {
    return "Rp " + angka.toLocaleString("id-ID");
}

// RENDER PRODUK
function renderProduk(data) {
    const grid = document.getElementById("produk-grid");
    grid.innerHTML = "";
    data.forEach(p => {
        const card = document.createElement("div");
        card.className = "produk-card";
        card.innerHTML = `
      <div class="produk-img">${p.emoji}</div>
      <div class="produk-info">
        <div class="produk-kategori">${p.kategori}</div>
        <div class="produk-name">${p.nama}</div>
        <div class="produk-harga">${formatRp(p.harga)}</div>
        <button class="btn-cart" onclick="tambahKeranjang(${p.id})">+ Keranjang</button>
      </div>
    `;
        grid.appendChild(card);
    });
}

// FILTER PRODUK
function filterProduk(kategori, btn) {
    filterAktif = kategori;
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const filtered = kategori === "semua" ? produkData : produkData.filter(p => p.kategori === kategori);
    renderProduk(filtered);
}

// KERANJANG
function tambahKeranjang(id) {
    const produk = produkData.find(p => p.id === id);
    const existing = cart.find(c => c.id === id);
    if (existing) {
        existing.qty++;
    } else {
        cart.push({ ...produk, qty: 1 });
    }
    updateCartUI();
    showToast(`${produk.emoji} ${produk.nama} ditambahkan ke keranjang`);
}

function updateCartUI() {
    const count = cart.reduce((a, c) => a + c.qty, 0);
    document.getElementById("cart-count").textContent = count;

    const itemsEl = document.getElementById("cart-items");
    const footerEl = document.getElementById("cart-footer");

    if (cart.length === 0) {
        itemsEl.innerHTML = '<p class="cart-empty">Keranjang masih kosong</p>';
        footerEl.style.display = "none";
        return;
    }

    footerEl.style.display = "block";
    itemsEl.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-emoji">${item.emoji}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.nama}</div>
        <div class="cart-item-harga">${formatRp(item.harga)}</div>
      </div>
      <div class="cart-item-qty">
        <button onclick="ubahQty(${item.id}, -1)">−</button>
        <span>${item.qty}</span>
        <button onclick="ubahQty(${item.id}, 1)">+</button>
      </div>
    </div>
  `).join("");

    const total = cart.reduce((a, c) => a + c.harga * c.qty, 0);
    document.getElementById("cart-total").textContent = formatRp(total);
}

function ubahQty(id, delta) {
    const item = cart.find(c => c.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) cart = cart.filter(c => c.id !== id);
    updateCartUI();
}

function toggleCart() {
    document.getElementById("cart-sidebar").classList.toggle("open");
    document.getElementById("cart-overlay").classList.toggle("open");
}

function checkout() {
    if (cart.length === 0) return;
    const pesan = cart.map(c => `${c.emoji} ${c.nama} x${c.qty} = ${formatRp(c.harga * c.qty)}`).join("%0A");
    const total = cart.reduce((a, c) => a + c.harga * c.qty, 0);
    const wa = `https://wa.me/6281234567890?text=Halo, saya ingin memesan:%0A${pesan}%0A%0ATotal: ${formatRp(total)}`;
    window.open(wa, "_blank");
}

// UPLOAD GAMBAR
function previewGambar(event) {
    const file = event.target.files[0];
    if (!file) return;
    tampilkanPreview(file);
}

function tampilkanPreview(file) {
    if (file.size > 5 * 1024 * 1024) {
        showToast("⚠️ Ukuran file maksimal 5MB");
        return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
        document.getElementById("preview-img").src = e.target.result;
        document.getElementById("preview-container").style.display = "block";
        document.getElementById("upload-area").style.display = "none";
    };
    reader.readAsDataURL(file);
}

function hapusPreview() {
    document.getElementById("preview-img").src = "";
    document.getElementById("preview-container").style.display = "none";
    document.getElementById("upload-area").style.display = "block";
    document.getElementById("file-input").value = "";
}

function dragOver(e) {
    e.preventDefault();
    document.getElementById("upload-area").classList.add("dragover");
}

function dropFile(e) {
    e.preventDefault();
    document.getElementById("upload-area").classList.remove("dragover");
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
        tampilkanPreview(file);
    }
}

// KIRIM REQUEST
function kirimRequest(e) {
    e.preventDefault();
    const nama = document.getElementById("req-nama").value.trim();
    const kontak = document.getElementById("req-kontak").value.trim();
    const jenis = document.getElementById("req-jenis").value;
    const deskripsi = document.getElementById("req-deskripsi").value.trim();

    // Kirim ke WhatsApp
    const pesan = `Halo FashionStore! Saya ingin request gambar baju:%0A%0ANama: ${nama}%0AKontak: ${kontak}%0AJenis: ${jenis || "Belum dipilih"}%0ADeskripsi: ${deskripsi || "Tidak ada deskripsi"}`;
    window.open(`https://wa.me/6281234567890?text=${pesan}`, "_blank");

    // Reset form
    document.getElementById("request-form").reset();
    hapusPreview();
    document.getElementById("request-success").style.display = "block";
    setTimeout(() => {
        document.getElementById("request-success").style.display = "none";
    }, 5000);
}

// TOAST NOTIFICATION
function showToast(pesan) {
    const toast = document.getElementById("toast");
    toast.textContent = pesan;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2800);
}

// INIT
renderProduk(produkData);
