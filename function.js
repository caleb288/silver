/* ========== Unified Advanced Cart (index.js) ========== */
/* Usage: include this on index.html (and any page with product cards/modals) */

(() => {
  // --- helpers ---
  const STORAGE_KEY = 'cart';
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  function readCart() { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  function saveCart(cart) { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); }
  function formatPrice(n){ return '$' + parseFloat(n).toFixed(2); }

  // --- DOM refs (may be absent on some pages) ---
  const cartArea = document.getElementById('cartArea');
  const cartCountEl = document.getElementById('cart-count');
  const cartItemsBox = document.getElementById('cartItemsBox');
  const emptyCart = document.getElementById('emptyCart');
  const itemsLabel = document.getElementById('itemsLabel');
  const checkoutBtn = document.getElementById('checkoutBtn') || document.querySelector('.checkout-btn');
  const viewBtn = document.getElementById('viewBtn') || document.querySelector('.view-btn');

  // --- toast ---
  function showToast(msg){
    let toast = document.getElementById('cart-toast');
    if(!toast){
      toast = document.createElement('div');
      toast.id = 'cart-toast';
      toast.className = 'cart-toast';
      toast.innerHTML = `<span id="toast-message"></span>`;
      document.body.appendChild(toast);
    }
    document.getElementById('toast-message').textContent = msg;
    toast.classList.add('show');
    setTimeout(()=> toast.classList.remove('show'), 2000);
  }

  // --- core addToCart exposed globally for legacy onclick compatibility ---
  window.addToCart = function(id, name, price, img, qty = 1){
    const cart = readCart();
    const key = String(id);
    const existing = cart.find(i => String(i.id) === key);
    if(existing){
      existing.quantity = (existing.quantity || 0) + qty;
    } else {
      cart.push({ id: key, name, price: Number(price), img, quantity: qty });
    }
    saveCart(cart);
    renderHover();
    showToast(`${qty} × ${name} added to cart`);
  };

  // --- render hover dropdown (reads localStorage fresh each time) ---
  function renderHover(){
    const cart = readCart();
    if(cartCountEl) cartCountEl.textContent = cart.reduce((s,i)=> s + (i.quantity||0), 0);

    if(!cartItemsBox || !emptyCart) return;

    if(cart.length === 0){
      emptyCart.style.display = 'block';
      cartItemsBox.style.display = 'none';
      itemsLabel && (itemsLabel.style.display = 'none');
      checkoutBtn && (checkoutBtn.style.display = 'none');
      viewBtn && (viewBtn.style.display = 'none');
      cartItemsBox.innerHTML = '';
      return;
    }

    emptyCart.style.display = 'none';
    cartItemsBox.style.display = 'block';
    itemsLabel && (itemsLabel.style.display = 'block');
    checkoutBtn && (checkoutBtn.style.display = 'block');
    viewBtn && (viewBtn.style.display = 'block');

    cartItemsBox.innerHTML = '';
    cart.forEach((it, idx) => {
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = `
        <img src="${it.img}" alt="${it.name}">
        <div style="flex:1; margin-left:8px;">
          <div class="cart-item-title">${it.name}</div>
          <div class="cart-item-price">${it.quantity} × ${formatPrice(it.price)}</div>
        </div>
        <button class="remove-from-hover" data-idx="${idx}" aria-label="Remove">✕</button>
      `;
      row.querySelector('.remove-from-hover').addEventListener('click', () => {
        const c = readCart();
        c.splice(idx,1);
        saveCart(c);
        renderHover();
      });
      cartItemsBox.appendChild(row);
    });
  }

  // --- attach add-to-cart handlers for product cards that use .add-to-cart (button inside .card-body) ---
  function initCardButtons(){
    $$('button.add-to-cart').forEach(btn => {
      // skip duplicate listeners
      if(btn.dataset.wired === '1') return;
      btn.dataset.wired = '1';

      btn.addEventListener('click', (e) => {
        // prefer inline onclick if present, else detect from DOM
        // If you use onclick="addToCart(...)" it will still work because addToCart is global.
        // This block auto-detects name/price/img from card structure.
        try {
          const cardBody = btn.closest('.card-body') || btn.closest('.product-card') || btn.closest('.card');
          const nameEl = cardBody.querySelector('.card-title, .product-title, h5, h3');
          const priceEl = cardBody.querySelector('.price, .product-price, .text-orange, p.price');
          const imgEl = btn.closest('.product-card')?.querySelector('img') || btn.closest('.card')?.querySelector('img');
          const name = nameEl ? nameEl.textContent.trim().replace(/\s{2,}/g,' ') : 'Product';
          const priceText = priceEl ? priceEl.textContent.replace('$','').trim() : '0';
          const price = parseFloat(priceText) || 0;
          const img = imgEl ? imgEl.getAttribute('src') : '';
          // add single qty
          addToCart(name+ '_' + price, name, price, img, 1);
        } catch(err){
          console.error('add-to-cart (card) error', err);
        }
      });
    });
  }
  // --- hover/click behaviour for cartArea (handles hover & click toggle for touch) ---
  function initHoverBehaviour(){
    if(!cartArea) return;
    let leaveTimer = null;
    cartArea.addEventListener('mouseenter', () => { clearTimeout(leaveTimer); cartArea.classList.add('hover-active'); });
    cartArea.addEventListener('mouseleave', () => { leaveTimer = setTimeout(()=>cartArea.classList.remove('hover-active'), 180); });

    // allow toggle on click (touch)
    const trigger = cartArea.querySelector('.cart-trigger');
    if(trigger && !trigger.dataset.wired){
      trigger.dataset.wired = '1';
      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        cartArea.classList.toggle('open');
      });
      // clicking outside closes
      document.addEventListener('click', (e) => {
        if(!cartArea.contains(e.target)) { cartArea.classList.remove('open'); cartArea.classList.remove('hover-active'); }
      });
    }
  }

  // --- init all ---
  function initAll(){
    initCardButtons();
    initModalControls();
    initHoverBehaviour();
    renderHover();
  }

  // run on DOM ready
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', initAll);
  } else initAll();

  // expose for debugging
  window._getCart = readCart;
})();


