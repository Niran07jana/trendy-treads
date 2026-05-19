/**
 * main.js — Trendy Threads
 * Technologies: Vanilla JS + jQuery 3.7
 * Features: Loader, Sticky Navbar, Cart (localStorage), Search, Counters,
 *           Quick View Modal, Toast Notifications, Scroll Animations
 */

// ═══════════════════════════════════════════════
//  PRODUCT DATA
// ═══════════════════════════════════════════════
const products = [
  { id: 1, name: 'Floral Dress',       price: 999,  category: 'dress',    img: 'https://source.unsplash.com/featured/600x800/?floral,dress&sig=1',     fallback: 'images/floral.svg',     desc: 'A beautiful floral dress perfect for any occasion.' },
  { id: 2, name: 'Stylish Handbag',    price: 799,  category: 'bag',      img: 'https://source.unsplash.com/featured/600x800/?handbag,fashion&sig=2',    fallback: 'images/handbag.svg',    desc: 'A chic handbag to complement every outfit.' },
  { id: 3, name: 'Classic Heels',      price: 1499, category: 'footwear', img: 'https://source.unsplash.com/featured/600x800/?heels,women&sig=3',       fallback: 'images/heel.svg',       desc: 'Timeless heels for formal and casual looks.' },
  { id: 4, name: 'Summer Top',         price: 599,  category: 'top',      img: 'https://source.unsplash.com/featured/600x800/?summer,top,tee&sig=4',        fallback: 'images/top.svg',        desc: 'Light and breezy top for summer days.' },
  { id: 5, name: 'Denim Jacket',       price: 1899, category: 'jacket',   img: 'https://source.unsplash.com/featured/600x800/?denim,jacket&sig=5',     fallback: 'images/jacket.svg',     desc: 'A classic denim jacket for a cool, layered look.' },
  { id: 6, name: 'Fashion Jewellery',  price: 499,  category: 'jewellery',img: 'https://source.unsplash.com/featured/600x800/?jewellery,accessories&sig=6',  fallback: 'images/jewellery.svg',  desc: 'Elegant jewellery to finish your look.' },
];

// ═══════════════════════════════════════════════
//  CART STATE  (persisted in localStorage)
// ═══════════════════════════════════════════════
let cart = JSON.parse(localStorage.getItem('tt_cart') || '[]');

function saveCart() { localStorage.setItem('tt_cart', JSON.stringify(cart)); }

function addToCart(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;
  const existing = cart.find(i => i.id === id);
  if (existing) { existing.qty++; }
  else { cart.push({ ...product, qty: 1 }); }
  saveCart();
  updateCartUI();
  showToast(`"${product.name}" added to cart! 🛍️`);
}

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
  updateCartUI();
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(id);
  else { saveCart(); updateCartUI(); }
}

function updateCartUI() {
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const count = cart.reduce((s, i) => s + i.qty, 0);

  $('#cartCount').text(count).toggleClass('bounce', count > 0);
  setTimeout(() => $('#cartCount').removeClass('bounce'), 600);

  $('#cartTotal').text(total.toLocaleString());

  if (!cart.length) {
    $('#cartItems').html('<p class="empty-cart">Your cart is empty.</p>');
    return;
  }

  const rows = cart.map(i => `
    <div class="cart-item">
      <img src="${i.img}" alt="${i.name}" loading="lazy" onerror="this.onerror=null;this.src='${i.fallback}'"/>
      <div class="cart-item-info">
        <p class="ci-name">${i.name}</p>
        <p class="ci-price">₹${(i.price * i.qty).toLocaleString()}</p>
        <div class="qty-controls">
          <button onclick="changeQty(${i.id}, -1)">−</button>
          <span>${i.qty}</span>
          <button onclick="changeQty(${i.id}, +1)">+</button>
        </div>
      </div>
      <button class="ci-remove" onclick="removeFromCart(${i.id})">×</button>
    </div>`).join('');

  $('#cartItems').html(rows);
}

// ═══════════════════════════════════════════════
//  TOAST
// ═══════════════════════════════════════════════
function showToast(msg) {
  const $t = $('#toast');
  $t.text(msg).addClass('show');
  setTimeout(() => $t.removeClass('show'), 3000);
}

// ═══════════════════════════════════════════════
//  QUICK VIEW MODAL
// ═══════════════════════════════════════════════
let quickViewId = null;

function openQuickView(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  quickViewId = id;
  $('#modalImg').off('error').on('error', function() { $(this).attr('src', p.fallback); });
  $('#modalImg').attr('src', p.img).attr('alt', p.name);
  $('#modalName').text(p.name);
  $('#modalPrice').text('₹' + p.price.toLocaleString());
  $('#modalDesc').text(p.desc);
  $('#quickModal, #modalOverlay').addClass('open');
  $('body').addClass('no-scroll');
}

// ═══════════════════════════════════════════════
//  SEARCH
// ═══════════════════════════════════════════════
function setupSearch() {
  const $input = $('#searchInput');
  const $drop  = $('#searchDropdown');

  $input.on('input', function () {
    const q = $(this).val().trim().toLowerCase();
    if (!q) { $drop.hide().empty(); return; }

    const matches = products.filter(p => p.name.toLowerCase().includes(q));
    if (!matches.length) {
      $drop.html('<div class="sd-item sd-empty">No results found</div>').show();
      return;
    }

    const html = matches.map(p =>
      `<div class="sd-item" onclick="window.location.href='products.html'">
        <img src="${p.img}" alt="${p.name}" loading="lazy" onerror="this.onerror=null;this.src='${p.fallback}'"/>
        <div><strong>${p.name}</strong><br/>₹${p.price.toLocaleString()}</div>
      </div>`
    ).join('');
    $drop.html(html).show();
  });

  $(document).on('click', function (e) {
    if (!$(e.target).closest('.search-wrap').length) $drop.hide();
  });
}

// ═══════════════════════════════════════════════
//  ANIMATED COUNTERS
// ═══════════════════════════════════════════════
function animateCounters() {
  $('.stat-num').each(function () {
    const $el  = $(this);
    const target = parseInt($el.data('target'));
    let current = 0;
    const step = Math.ceil(target / 60);
    const timer = setInterval(() => {
      current += step;
      if (current >= target) { current = target; clearInterval(timer); }
      $el.text(current.toLocaleString());
    }, 20);
  });
}

// ═══════════════════════════════════════════════
//  SCROLL REVEAL
// ═══════════════════════════════════════════════
function setupScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        // Trigger counters when stats section appears
        if (e.target.closest('.stats-bar')) animateCounters();
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.fade-up, .product-card, .stat').forEach(el => observer.observe(el));
}

// ═══════════════════════════════════════════════
//  FEATURED GRID (index.html only)
// ═══════════════════════════════════════════════
function renderFeatured() {
  const $grid = $('#featuredGrid');
  if (!$grid.length) return;
  const featured = products.slice(0, 3);
  featured.forEach((p, i) => {
    $grid.append(`
      <div class="product-card fade-up" style="animation-delay:${i * 0.15}s">
        <div class="card-img-wrap">
          <img src="${p.img}" alt="${p.name}" loading="lazy" onerror="this.onerror=null;this.src='${p.fallback}'"/>
          <div class="card-overlay">
            <button class="btn-quick" onclick="openQuickView(${p.id})">Quick View</button>
          </div>
        </div>
        <div class="card-body">
          <h3>${p.name}</h3>
          <p class="card-price">₹${p.price.toLocaleString()}</p>
          <button class="btn-add" onclick="addToCart(${p.id})">Add to Cart</button>
        </div>
      </div>`);
  });
}

// ═══════════════════════════════════════════════
//  DOCUMENT READY
// ═══════════════════════════════════════════════
$(document).ready(function () {

  // ── Loader ──
  setTimeout(() => {
    $('#loader').addClass('loaded');
    setTimeout(() => $('#loader').hide(), 500);
  }, 1200);

  // ── Sticky Navbar ──
  $(window).on('scroll', function () {
    $('#navbar').toggleClass('scrolled', $(this).scrollTop() > 50);
  });

  // ── Hamburger ──
  $('#hamburger').on('click', function () {
    $('.nav-links').toggleClass('open');
  });

  // ── Cart ──
  $('#cartIcon').on('click', function () {
    $('#cartSidebar, #cartOverlay').addClass('open');
    $('body').addClass('no-scroll');
  });
  $('#closeCart, #cartOverlay').on('click', function () {
    $('#cartSidebar, #cartOverlay').removeClass('open');
    $('body').removeClass('no-scroll');
  });

  // ── Modal ──
  $('#modalClose, #modalOverlay').on('click', function () {
    $('#quickModal, #modalOverlay').removeClass('open');
    $('body').removeClass('no-scroll');
  });
  $('#modalAddCart').on('click', function () {
    if (quickViewId !== null) {
      addToCart(quickViewId);
      $('#quickModal, #modalOverlay').removeClass('open');
      $('body').removeClass('no-scroll');
    }
  });

  // ── Init ──
  updateCartUI();
  setupSearch();
  renderFeatured();
  setupScrollReveal();
});
