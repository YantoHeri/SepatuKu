const CART_KEY = "sepatuKu_cart";

function getCart() {
  return JSON.parse(localStorage.getItem(CART_KEY)) || [];
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function updateCartBadge() {
  const total = getCart().reduce((s, i) => s + i.qty, 0);
  const $badge = $("#cartBadge");
  if ($badge.length) {
    $badge.text(total);
    // Motion: badge pop saat berubah
    if (window.Motion && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      Motion.animate("#cartBadge", { scale: [1.35, 1] }, { duration: 0.3 });
    }
  }
}

/* ===== TAMBAH KE KERANJANG ===== */
function tambahKeCart(produk, ukuran) {
  const cart = getCart();
  const existing = cart.find(i => i.id === produk.id && i.ukuran === ukuran);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: produk.id, nama: produk.nama, harga: produk.harga,
      gambar: produk.gambar, ukuran: ukuran, qty: 1
    });
  }
  saveCart(cart);
  alert(`${produk.nama} (size ${ukuran}) ditambahkan ke keranjang.`);
}

/* ===== RENDER KERANJANG (jQuery) ===== */
function renderCart() {
  const cart = getCart();
  const $tbody = $("#cartBody").empty();

  if (cart.length === 0) {
    $("#cartEmpty").show();
    $("#cartTable").hide();
    $("#cartTotal").text("Rp 0");
    return;
  }
  $("#cartEmpty").hide();
  $("#cartTable").show();

  let total = 0;
  $.each(cart, function (index, item) {
    const subtotal = item.harga * item.qty;
    total += subtotal;
    $tbody.append(`
      <tr>
        <td data-label="Produk">
          <img src="${item.gambar}" class="cart-img" alt="${item.nama}"
               onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2280%22 height=%2280%22><rect fill=%22%23111%22 width=%2280%22 height=%2280%22/></svg>'">
          ${item.nama}
        </td>
        <td data-label="Ukuran">${item.ukuran}</td>
        <td data-label="Harga">Rp ${item.harga.toLocaleString("id-ID")}</td>
        <td data-label="Qty">
          <button class="qty-btn minus" data-idx="${index}">−</button>
          <span style="margin:0 8px">${item.qty}</span>
          <button class="qty-btn plus" data-idx="${index}">+</button>
        </td>
        <td data-label="Subtotal">Rp ${subtotal.toLocaleString("id-ID")}</td>
        <td><button class="btn-hapus" data-idx="${index}">×</button></td>
      </tr>`);
  });
  $("#cartTotal").text("Rp " + total.toLocaleString("id-ID"));
}

/* ===== EVENT jQuery ===== */
$(document).ready(function () {
  renderCart();
  updateCartBadge();

  $(document).on("click", ".plus", function () {
    const cart = getCart();
    cart[$(this).data("idx")].qty++;
    saveCart(cart); renderCart();
  });

  $(document).on("click", ".minus", function () {
    const cart = getCart();
    const i = $(this).data("idx");
    if (cart[i].qty > 1) cart[i].qty--;
    else cart.splice(i, 1);
    saveCart(cart); renderCart();
  });

  $(document).on("click", ".btn-hapus", function () {
    const cart = getCart();
    cart.splice($(this).data("idx"), 1);
    saveCart(cart); renderCart();
  });
});