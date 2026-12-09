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
    if (window.Motion && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      Motion.animate("#cartBadge", { scale: [1.35, 1] }, { duration: 0.3 });
    }
  }
}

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
    
    // Cari data produk asli untuk mendapatkan daftar ukuran yang tersedia
    const produkAsli = produkSepatu.find(p => p.id === item.id);
    const opsiUkuran = produkAsli ? produkAsli.ukuran : [item.ukuran];

    // Buat dropdown untuk edit ukuran
    let selectHtml = `<select class="edit-ukuran" data-idx="${index}">`;
    opsiUkuran.forEach(u => {
      selectHtml += `<option value="${u}" ${Number(u) === Number(item.ukuran) ? 'selected' : ''}>${u}</option>`;
    });
    selectHtml += `</select>`;

    $tbody.append(`
      <tr>
        <td data-label="Produk">
          <img src="${item.gambar}" class="cart-img" alt="${item.nama}"
               onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2280%22 height=%2280%22><rect fill=%22%23111%22 width=%2280%22 height=%2280%22/></svg>'">
          ${item.nama}
        </td>
        <td data-label="Ukuran">${selectHtml}</td>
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

  // ===== FITUR BARU: EDIT UKURAN =====
  $(document).on("change", ".edit-ukuran", function () {
    const index = $(this).data("idx");
    const newSize = $(this).val();
    const cart = getCart();
    
    // Cek apakah ukuran baru sudah ada di keranjang untuk produk yang sama
    const existingItemIndex = cart.findIndex((item, i) => 
      i !== index && item.id === cart[index].id && item.ukuran === newSize
    );

    if (existingItemIndex !== -1) {
      // Jika ukuran baru sudah ada, gabungkan qty-nya dan hapus baris yang lama
      cart[existingItemIndex].qty += cart[index].qty;
      cart.splice(index, 1);
    } else {
      // Jika belum ada, langsung ganti ukurannya
      cart[index].ukuran = newSize;
    }

    saveCart(cart);
    renderCart(); // Render ulang untuk merapikan urutan
  });
});