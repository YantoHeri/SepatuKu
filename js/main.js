let produkTerpilih = null;
let ukuranTerpilih = null;

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ===== RENDER PRODUK ===== */
function renderProduk(list) {
  const container = document.getElementById("katalog");
  container.innerHTML = "";

  if (list.length === 0) {
    container.innerHTML = "<p class='empty-msg'>Produk tidak ditemukan.</p>";
    return;
  }

  list.forEach(function (p) {
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <img src="${p.gambar}" alt="${p.nama}" loading="lazy"
           onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22800%22 height=%22800%22><rect fill=%22%23111%22 width=%22800%22 height=%22800%22/><text fill=%22%23555%22 x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 font-size=%2224%22>SepatuKu</text></svg>'">
      <div class="product-info">
        <span class="tag">${p.sub}</span>
        <h3>${p.nama}</h3>
        <p class="harga">Rp ${p.harga.toLocaleString("id-ID")}</p>
        <button class="btn-pilih" data-id="${p.id}">Pilih Ukuran</button>
      </div>`;
    container.appendChild(card);
  });

  document.querySelectorAll(".btn-pilih").forEach(btn => {
    btn.addEventListener("click", function () {
      bukaModal(parseInt(this.dataset.id));
    });
  });

  animateCardsIn();
}

/* ===== ANIME.JS: KARTU MUNCUL BERURUTAN ===== */
function animateCardsIn() {
  if (prefersReduced) {
    document.querySelectorAll(".product-card").forEach(c => c.style.opacity = "1");
    return;
  }
  anime.animate('.product-card', {
    opacity: [0, 1],
    translateY: [24, 0],
    delay: anime.stagger(70),
    duration: 600,
    ease: 'outQuad'
  });
}

/* ===== MODAL UKURAN ===== */
function bukaModal(id) {
  produkTerpilih = produkSepatu.find(p => p.id === id);
  ukuranTerpilih = null;

  document.getElementById("modalNama").textContent  = produkTerpilih.nama;
  document.getElementById("modalHarga").textContent =
      "Rp " + produkTerpilih.harga.toLocaleString("id-ID");

  const sizeBox = document.getElementById("sizeOptions");
  sizeBox.innerHTML = "";
  produkTerpilih.ukuran.forEach(u => {
    const b = document.createElement("button");
    b.className = "size-btn";
    b.textContent = u;
    b.addEventListener("click", function () {
      sizeBox.querySelectorAll(".size-btn").forEach(x => x.classList.remove("active"));
      this.classList.add("active");
      ukuranTerpilih = u;
    });
    sizeBox.appendChild(b);
  });

  const modal = document.getElementById("modalUkuran");
  modal.classList.remove("hidden");

  if (!prefersReduced) {
    anime.animate('#modalUkuran .modal-content', {
      scale: [0.92, 1],
      opacity: [0, 1],
      duration: 320,
      ease: 'outCubic'
    });
  }
}

document.getElementById("btnBatal").addEventListener("click", () => {
  document.getElementById("modalUkuran").classList.add("hidden");
});

document.getElementById("btnTambah").addEventListener("click", function () {
  if (!ukuranTerpilih) {
    alert("Silakan pilih ukuran terlebih dahulu!");
    return;
  }
  tambahKeCart(produkTerpilih, ukuranTerpilih);
  document.getElementById("modalUkuran").classList.add("hidden");
});

/* ===== FILTER & SEARCH ===== */
function filterProduk() {
  const keyword = document.getElementById("searchInput").value.toLowerCase();
  const kat     = document.getElementById("kategoriFilter").value;
  const sub     = document.getElementById("subFilter").value;

  const hasil = produkSepatu.filter(p => {
    const cocokNama = p.nama.toLowerCase().includes(keyword);
    const cocokKat  = !kat || p.kategori === kat;
    const cocokSub  = !sub || p.sub === sub;
    return cocokNama && cocokKat && cocokSub;
  });
  renderProduk(hasil);
}

document.getElementById("searchInput").addEventListener("input", filterProduk);

document.getElementById("kategoriFilter").addEventListener("change", function () {
  const subSelect = document.getElementById("subFilter");
  subSelect.innerHTML = '<option value="">Semua Sub-Kategori</option>';
  if (this.value) {
    kategoriSepatu[this.value].forEach(s => {
      subSelect.innerHTML += `<option>${s}</option>`;
    });
  }
  filterProduk();
});

document.getElementById("subFilter").addEventListener("change", filterProduk);

/* ===== INIT ===== */
document.addEventListener("DOMContentLoaded", () => {
  renderProduk(produkSepatu);
  if (typeof updateCartBadge === "function") updateCartBadge();
});