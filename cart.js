/* ========== cartpage.js — reads same localStorage and manages cart page ========== */

(() => {
  const STORAGE_KEY = 'cart';
  const cartTableBody = document.getElementById('cartBody');
  const subtotalEl = document.getElementById('cartSubtotal');

  function readCart(){ return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  function saveCart(cart){ localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); }
  function formatPrice(n){ return '$' + parseFloat(n).toFixed(2); }

  function renderCartPage(){
    const cart = readCart();
    if(!cartTableBody) return;

    cartTableBody.innerHTML = '';
    let subtotal = 0;

    cart.forEach((it, idx) => {
      const lineTotal = (it.price || 0) * (it.quantity || 1);
      subtotal += lineTotal;
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="min-width:200px;">
          <div style="display:flex; align-items:center; gap:12px;">
            <img src="${it.img}" alt="${it.name}" style="width:80px; height:80px; object-fit:cover; border-radius:8px;">
            <div>
              <div style="font-weight:700;">${it.name}</div>
            </div>
          </div>
        </td>
        <td>${formatPrice(it.price)}</td>
        <td>
          <input type="number" min="1" value="${it.quantity}" class="form-control qty-input" data-idx="${idx}">
        </td>
        <td class="line-total">${formatPrice(lineTotal)}</td>
        <td><button class="btn btn-sm btn-danger remove-btn" data-idx="${idx}">Remove</button></td>
      `;
      cartTableBody.appendChild(tr);
    });

    subtotalEl && (subtotalEl.textContent = formatPrice(subtotal));

    // wire qty change handlers
    document.querySelectorAll('.qty-input').forEach(input => {
      input.removeEventListener('change', qtyChangeHandler);
      input.addEventListener('change', qtyChangeHandler);
    });

    // wire remove buttons
    document.querySelectorAll('.remove-btn').forEach(btn => {
      btn.removeEventListener('click', removeHandler);
      btn.addEventListener('click', removeHandler);
    });
  }

  function qtyChangeHandler(e){
    const idx = Number(e.target.dataset.idx);
    let val = parseInt(e.target.value) || 1;
    if(val < 1) val = 1;
    const cart = readCart();
    if(!cart[idx]) return;
    cart[idx].quantity = val;
    saveCart(cart);
    renderCartPage();
    // update navbar hover count immediately (if index.js loaded on same page)
    try { if(window._getCart) { const total = cart.reduce((s,i)=> s+(i.quantity||0),0); document.getElementById('cart-count').textContent = total; } } catch(e){}
  }

  function removeHandler(e){
    const idx = Number(e.target.dataset.idx);
    const cart = readCart();
    if(!cart[idx]) return;
    cart.splice(idx,1);
    saveCart(cart);
    renderCartPage();
    // update hover
    try { if(window._getCart) window._getCart(); } catch(e){}
    try { document.getElementById('cart-count').textContent = cart.reduce((s,i)=> s+(i.quantity||0),0); } catch(e){}
  }

  // init
  document.addEventListener('DOMContentLoaded', renderCartPage);
})();







