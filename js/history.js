const ORDER_KEY = "sepatuKu_orders";

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buatKartuRiwayat(o) {
  let itemsHtml = "<ul class='order-items-list'>";
  (o.items || []).forEach(item => {
    const subtotal = item.harga * item.qty;
    itemsHtml += `<li><strong>${escapeHtml(item.nama)}</strong> (Size: ${escapeHtml(item.ukuran)}) &times; ${item.qty} pcs — Rp ${subtotal.toLocaleString("id-ID")}</li>`;
  });
  itemsHtml += "</ul>";

  return `
    <article class="order-card">
      <div class="order-card-header">
        <h4>Pesanan #${escapeHtml(o.noOrder)}</h4>
        <span class="order-status">Pesanan Tercatat</span>
      </div>
      <p><strong>${escapeHtml(o.nama)}</strong> &mdash; ${escapeHtml(o.telepon)}</p>
      ${o.alamat ? `<p>Alamat: ${escapeHtml(o.alamat)}</p>` : ""}
      <p>Metode Pembayaran: <strong>${escapeHtml(o.metode)}</strong></p>
      ${itemsHtml}
      <div class="order-card-footer">
        <small>${new Date(o.tanggal).toLocaleString("id-ID")}</small>
        <p style="margin:0;">Total: <strong>Rp ${Number(o.total).toLocaleString("id-ID")}</strong></p>
      </div>
    </article>`;
}

function renderHasilRiwayat(orders, emptyMessage) {
  const list = document.getElementById("riwayatList");
  if (!orders || orders.length === 0) {
    list.innerHTML = `<p class="empty-msg">${emptyMessage}</p>`;
    return;
  }

  list.innerHTML = "";
  orders.slice().reverse().forEach(o => {
    list.innerHTML += buatKartuRiwayat(o);
  });
}

function cariRiwayat() {
  const keyword = document.getElementById("searchTelepon").value.trim();
  const list = document.getElementById("riwayatList");

  if (keyword === "") {
    list.innerHTML = "<p class='empty-msg'>Silakan masukkan nomor telepon atau nomor order terlebih dahulu.</p>";
    return;
  }

  const orders = JSON.parse(localStorage.getItem(ORDER_KEY)) || [];
  const lowerKey = keyword.toLowerCase();

  const hasilPencarian = orders.filter(o =>
    String(o.telepon || "").trim() === keyword ||
    String(o.noOrder || "").trim().toLowerCase() === lowerKey
  );

  renderHasilRiwayat(
    hasilPencarian,
    `Tidak ada riwayat transaksi untuk "${escapeHtml(keyword)}".`
  );
}

function tampilkanSemuaRiwayat() {
  const orders = JSON.parse(localStorage.getItem(ORDER_KEY)) || [];
  renderHasilRiwayat(
    orders,
    "Belum ada transaksi tersimpan. <a href='index.html' class='inline-link'>Mulai belanja sekarang</a>."
  );
}

document.addEventListener("DOMContentLoaded", () => {
  if (typeof updateCartBadge === "function") updateCartBadge();

  const params = new URLSearchParams(window.location.search);
  const telParam = params.get("tel");

  if (telParam && telParam.trim() !== "") {
    document.getElementById("searchTelepon").value = telParam.trim();
    cariRiwayat();
  } else {
    document.getElementById("riwayatList").innerHTML =
      "<p class='empty-msg'>Masukkan nomor telepon atau nomor order untuk melihat riwayat transaksi Anda, atau klik <strong>Lihat Semua</strong>.</p>";
  }

  document.getElementById("btnCariRiwayat").addEventListener("click", cariRiwayat);
  document.getElementById("btnSemuaRiwayat").addEventListener("click", tampilkanSemuaRiwayat);

  document.getElementById("searchTelepon").addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      cariRiwayat();
    }
  });
});
