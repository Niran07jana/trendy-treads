/**
 * auth.js — Trendy Threads
 * Features: Login, Register (via PHP API), Checkout, My Orders
 */

// ═══════════════════════════════════════════════
//  AUTH STATE
// ═══════════════════════════════════════════════
let currentUser = JSON.parse(sessionStorage.getItem('tt_user') || 'null');

function saveUser(user) {
  currentUser = user;
  sessionStorage.setItem('tt_user', JSON.stringify(user));
}

function refreshUserUI() {
  if (currentUser) {
    $('#loginBtn').hide();
    $('.user-chip-wrap').addClass('visible');
    $('#userName').text(currentUser.name.split(' ')[0]);
    $('#userAvatar').text(currentUser.name.charAt(0).toUpperCase());
  } else {
    $('#loginBtn').show();
    $('.user-chip-wrap').removeClass('visible');
    $('.user-dropdown').removeClass('open');
  }
}

// ═══════════════════════════════════════════════
//  USER DROPDOWN
// ═══════════════════════════════════════════════
function toggleUserDropdown(e) {
  e.stopPropagation();
  $('.user-dropdown').toggleClass('open');
}

$(document).on('click', function (e) {
  if (!$(e.target).closest('.user-chip-wrap').length) {
    $('.user-dropdown').removeClass('open');
  }
});

// ═══════════════════════════════════════════════
//  AUTH MODAL
// ═══════════════════════════════════════════════
function openAuthModal() {
  $('#authModal').addClass('open');
  $('body').addClass('no-scroll');
}

function closeAuthModal() {
  $('#authModal').removeClass('open');
  $('body').removeClass('no-scroll');
  clearAuthMsgs();
}

function switchAuthTab(tab) {
  $('.auth-tab').removeClass('active');
  $('.auth-panel').removeClass('active');
  if (tab === 'login') {
    $('.auth-tab').eq(0).addClass('active');
    $('#loginPanel').addClass('active');
  } else {
    $('.auth-tab').eq(1).addClass('active');
    $('#registerPanel').addClass('active');
  }
  clearAuthMsgs();
}

function clearAuthMsgs() {
  $('.auth-msg').removeClass('success error').text('').hide();
}

function showMsg(id, text, type) {
  $('#' + id).removeClass('success error').addClass(type).text(text).show();
}

// ═══════════════════════════════════════════════
//  LOGIN
// ═══════════════════════════════════════════════
function doLogin() {
  const email    = $('#loginEmail').val().trim();
  const password = $('#loginPassword').val();

  if (!email || !password) {
    showMsg('loginMsg', 'Please fill in all fields.', 'error');
    return;
  }

  $.ajax({
    url: 'api/login.php',
    method: 'POST',
    contentType: 'application/json',
    data: JSON.stringify({ email, password }),
    success: function (res) {
      if (res.success) {
        saveUser(res.user);
        refreshUserUI();
        showMsg('loginMsg', 'Welcome back, ' + res.user.name + '! 👋', 'success');
        setTimeout(closeAuthModal, 1200);
        showToast('Logged in as ' + res.user.name + ' ✓');
      } else {
        showMsg('loginMsg', res.message || 'Invalid credentials.', 'error');
      }
    },
    error: function () {
      demoLogin(email, password);
    }
  });
}

function demoLogin(email, password) {
  const users = JSON.parse(localStorage.getItem('tt_users') || '[]');
  const user  = users.find(u => u.email === email && u.password === password);
  if (user) {
    saveUser({ name: user.name, email: user.email });
    refreshUserUI();
    showMsg('loginMsg', 'Welcome back, ' + user.name + '! 👋', 'success');
    setTimeout(closeAuthModal, 1200);
    showToast('Logged in as ' + user.name + ' ✓');
  } else {
    showMsg('loginMsg', 'Invalid email or password.', 'error');
  }
}

// ═══════════════════════════════════════════════
//  REGISTER
// ═══════════════════════════════════════════════
function doRegister() {
  const name     = $('#regName').val().trim();
  const email    = $('#regEmail').val().trim();
  const password = $('#regPassword').val();

  if (!name || !email || !password) {
    showMsg('registerMsg', 'Please fill in all fields.', 'error');
    return;
  }
  if (password.length < 6) {
    showMsg('registerMsg', 'Password must be at least 6 characters.', 'error');
    return;
  }

  $.ajax({
    url: 'api/register.php',
    method: 'POST',
    contentType: 'application/json',
    data: JSON.stringify({ name, email, password }),
    success: function (res) {
      if (res.success) {
        showMsg('registerMsg', 'Account created! You can now login.', 'success');
        setTimeout(() => switchAuthTab('login'), 1500);
      } else {
        showMsg('registerMsg', res.message || 'Registration failed.', 'error');
      }
    },
    error: function () {
      demoRegister(name, email, password);
    }
  });
}

function demoRegister(name, email, password) {
  const users = JSON.parse(localStorage.getItem('tt_users') || '[]');
  if (users.find(u => u.email === email)) {
    showMsg('registerMsg', 'Email already registered.', 'error');
    return;
  }
  users.push({ name, email, password });
  localStorage.setItem('tt_users', JSON.stringify(users));
  showMsg('registerMsg', 'Account created! You can now login.', 'success');
  setTimeout(() => switchAuthTab('login'), 1500);
}

// ═══════════════════════════════════════════════
//  LOGOUT
// ═══════════════════════════════════════════════
function logoutUser() {
  currentUser = null;
  sessionStorage.removeItem('tt_user');
  refreshUserUI();
  $('.user-dropdown').removeClass('open');
  showToast('Logged out successfully.');
}

// ═══════════════════════════════════════════════
//  MY ORDERS MODAL
// ═══════════════════════════════════════════════
function openMyOrders() {
  $('.user-dropdown').removeClass('open');
  $('#ordersModal').addClass('open');
  $('body').addClass('no-scroll');
  loadOrders();
}

function closeMyOrders() {
  $('#ordersModal').removeClass('open');
  $('body').removeClass('no-scroll');
}

function loadOrders() {
  const $body = $('#ordersBody');
  $body.html('<p style="text-align:center;padding:40px;color:var(--mid);">Loading orders…</p>');

  const email = currentUser ? currentUser.email : null;

  $.ajax({
    url: 'api/get_orders.php',
    method: 'POST',
    contentType: 'application/json',
    data: JSON.stringify({ email }),
    success: function (res) {
      if (res.success) {
        renderOrders(res.orders);
      } else {
        renderOrdersFromLocal();
      }
    },
    error: function () {
      renderOrdersFromLocal();
    }
  });
}

function renderOrdersFromLocal() {
  // Demo mode: load from localStorage, filtered by current user email
  const allOrders = JSON.parse(localStorage.getItem('tt_orders') || '[]');
  const email = currentUser ? currentUser.email : null;
  // Orders saved in demo mode store user email too (if logged in)
  const orders = allOrders.filter(o => !email || !o.user || o.user === email || o.user === 'guest');
  renderOrders(orders.reverse()); // newest first
}

function renderOrders(orders) {
  const $body = $('#ordersBody');

  if (!orders || !orders.length) {
    $body.html(`
      <div class="orders-empty">
        <div class="oe-icon">📦</div>
        <h3>No orders yet</h3>
        <p>You haven't placed any orders. Start shopping!</p>
        <button class="btn-shop" onclick="closeMyOrders(); window.location.href='products.html'">Shop Now</button>
      </div>`);
    return;
  }

  const cards = orders.map(order => {
    const items   = order.items || [];
    const total   = order.total || items.reduce((s, i) => s + i.price * i.qty, 0);
    const status  = order.status || 'pending';
    const date    = order.date || order.placed_at || '';
    const ship    = order.shipping || {};

    const itemsHtml = items.map(i => `
      <div class="oc-item">
        <img src="${i.img}" alt="${i.name}" onerror="this.src='https://via.placeholder.com/50x58?text=?'"/>
        <div class="oc-item-info">
          <div class="oc-item-name">${i.name}</div>
          <div class="oc-item-meta">Qty: ${i.qty} &nbsp;·&nbsp; ₹${i.price.toLocaleString()} each</div>
        </div>
        <div class="oc-item-price">₹${(i.price * i.qty).toLocaleString()}</div>
      </div>`).join('');

    const shippingHtml = ship.name ? `
      <div class="order-card-shipping">
        <span class="ship-icon">📍</span>
        <div class="ship-addr">
          <b>${ship.name} · ${ship.phone || ''}</b>
          ${ship.address}, ${ship.city}, ${ship.state} – ${ship.pincode}
        </div>
      </div>` : '';

    return `
      <div class="order-card">
        <div class="order-card-header">
          <div class="oc-left">
            <div class="oc-id">${order.order_id}</div>
            <div class="oc-date">${date}</div>
          </div>
          <div class="oc-right">
            <div class="oc-total">₹${Number(total).toLocaleString()}</div>
            <span class="status-badge status-${status}">${status}</span>
          </div>
        </div>
        <div class="order-card-items">${itemsHtml}</div>
        ${shippingHtml}
      </div>`;
  }).join('');

  $body.html(cards);
}

// ═══════════════════════════════════════════════
//  CHECKOUT MODAL
// ═══════════════════════════════════════════════
function openCheckout() {
  if (!cart.length) {
    showToast('Your cart is empty! 🛒');
    return;
  }

  if (currentUser) {
    $('#coName').val(currentUser.name);
  }

  const rows = cart.map(i => `
    <div class="co-item">
      <img src="${i.img}" alt="${i.name}" onerror="this.src='https://via.placeholder.com/52x60?text=?'"/>
      <div class="co-item-info">
        <div class="co-name">${i.name}</div>
        <div class="co-qty">Qty: ${i.qty}</div>
      </div>
      <div class="co-item-price">₹${(i.price * i.qty).toLocaleString()}</div>
    </div>`).join('');
  $('#coItems').html(rows);

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  $('#coTotal').text(total.toLocaleString());

  $('#checkoutForm').show();
  $('#orderSuccess').hide();
  $('#checkoutMsg').removeClass('success error').hide();

  $('#cartSidebar, #cartOverlay').removeClass('open');

  $('#checkoutModal').addClass('open');
  $('body').addClass('no-scroll');
}

function closeCheckout() {
  $('#checkoutModal').removeClass('open');
  $('body').removeClass('no-scroll');
}

// ═══════════════════════════════════════════════
//  PLACE ORDER
// ═══════════════════════════════════════════════
function placeOrder() {
  const name    = $('#coName').val().trim();
  const phone   = $('#coPhone').val().trim();
  const address = $('#coAddress').val().trim();
  const city    = $('#coCity').val().trim();
  const state   = $('#coState').val().trim();
  const pincode = $('#coPincode').val().trim();

  if (!name || !phone || !address || !city || !state || !pincode) {
    $('#checkoutMsg').removeClass('success error').addClass('error')
      .text('Please fill in all shipping details.').show();
    return;
  }
  if (!/^\d{10}$/.test(phone)) {
    $('#checkoutMsg').removeClass('success error').addClass('error')
      .text('Please enter a valid 10-digit phone number.').show();
    return;
  }

  const orderId   = 'TT' + Date.now().toString().slice(-8);
  const orderData = {
    order_id: orderId,
    user:     currentUser ? currentUser.email : 'guest',
    items:    cart,
    total:    cart.reduce((s, i) => s + i.price * i.qty, 0),
    shipping: { name, phone, address, city, state, pincode }
  };

  $.ajax({
    url: 'api/place_order.php',
    method: 'POST',
    contentType: 'application/json',
    data: JSON.stringify(orderData),
    success: function (res) {
      if (res.success) {
        demoSaveOrder(orderData); // also save locally so My Orders works offline
        showOrderSuccess(res.order_id || orderId, orderData);
      } else {
        demoPlaceOrder(orderData, orderId);
      }
    },
    error: function () {
      demoPlaceOrder(orderData, orderId);
    }
  });
}

function demoSaveOrder(orderData) {
  const orders = JSON.parse(localStorage.getItem('tt_orders') || '[]');
  orders.push({
    order_id: orderData.order_id,
    user:     orderData.user,
    items:    [...orderData.items],
    total:    orderData.total,
    shipping: orderData.shipping,
    status:   'pending',
    date:     new Date().toLocaleString()
  });
  localStorage.setItem('tt_orders', JSON.stringify(orders));
}

function demoPlaceOrder(orderData, orderId) {
  demoSaveOrder(orderData);
  showOrderSuccess(orderId, orderData);
}

function showOrderSuccess(orderId, orderData) {
  const placedHtml = (orderData ? orderData.items : cart).map(i => `
    <div class="placed-item">
      <img src="${i.img}" alt="${i.name}" onerror="this.src='https://via.placeholder.com/44x50?text=?'"/>
      <span class="pi-name">${i.name} × ${i.qty}</span>
      <span class="pi-price">₹${(i.price * i.qty).toLocaleString()}</span>
    </div>`).join('');

  $('#placedItems').html(placedHtml);
  $('#orderIdDisplay').text('Order ID: ' + orderId);

  $('#checkoutForm').hide();
  $('#orderSuccess').css('display', 'block');

  cart = [];
  saveCart();
  updateCartUI();
}

// ═══════════════════════════════════════════════
//  INIT
// ═══════════════════════════════════════════════
$(document).ready(function () {
  refreshUserUI();
});
