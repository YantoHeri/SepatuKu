const ORDER_KEY = "sepatuKu_orders";

function validasiForm() {
  let valid = true;
  const rules = [
    { id:"nama",    err:"errNama",    msg:"Nama minimal 3 karakter",
      test: v => v.trim().length >= 3 },
    { id:"email",   err:"errEmail",   msg:"Email tidak valid",
      test: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) },
    { id:"telepon", err:"errTelepon", msg:"Telepon 10–13 digit angka",
      test: v => /^[0-9]{10,13}$/.test(v) },
    { id:"alamat",  err:"errAlamat",  msg:"Alamat minimal 10 karakter",
      test: v => v.trim().length >= 10 },
    { id:"metode",  err:"errMetode",  msg:"Pilih metode pembayaran",
      test: v => v !== "" }
  ];

  rules.forEach(r => {
    const input = document.getElementById(r.id);
    const errEl = document.getElementById(r.err);
    if (!r.test(input.value)) {
      errEl.textContent = r.msg;
      input.classList.add("invalid");
      valid = false;
    } else {
      errEl.textContent = "";
      input.classList.remove("invalid");
    }
  });
  return valid;
}

function renderCheckoutTotal() {
  const cart = getCart();
  const total = cart.reduce((s, i) => s + i.harga * i.qty, 0);
  document.getElementById("checkoutTotal").textContent =
    "Rp " + total.toLocaleString("id-ID");
}

// ===== SUBMIT FORM CHECKOUT =====
document.getElementById("formOrder").addEventListener("submit", function (e) {
  e.preventDefault();
  if (!validasiForm()) return alert("Periksa kembali data Anda.");

  const cart = getCart();
  if (cart.length === 0) return alert("Keranjang masih kosong!");

  const teleponInput = document.getElementById("telepon").value.trim();
  const total = cart.reduce((s, i) => s + i.harga * i.qty, 0);

  const order = {
    noOrder : "SK-" + Date.now(),
    nama    : document.getElementById("nama").value.trim(),
    email   : document.getElementById("email").value.trim(),
    telepon : teleponInput,
    alamat  : document.getElementById("alamat").value.trim(),
    metode  : document.getElementById("metode").value,
    items   : cart,
    total   : total,
    tanggal : new Date().toISOString()
  };

  const orders = JSON.parse(localStorage.getItem(ORDER_KEY)) || [];
  orders.push(order);
  localStorage.setItem(ORDER_KEY, JSON.stringify(orders));

  localStorage.removeItem(CART_KEY);
  updateCartBadge();

  alert(`Pesanan berhasil!\nNo. Order: ${order.noOrder}\nTotal: Rp ${total.toLocaleString("id-ID")}`);

  this.reset();
  renderCheckoutTotal();
  window.location.href = `history.html?tel=${encodeURIComponent(teleponInput)}`;
});

document.addEventListener("DOMContentLoaded", () => {
  renderCheckoutTotal();
  if (typeof updateCartBadge === "function") updateCartBadge();
});
