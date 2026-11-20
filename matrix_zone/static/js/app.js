const state = { products: [], category: 'All', search: '' };
const $ = (selector) => document.querySelector(selector);

async function api(url, options = {}) {
  const response = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}

function money(value) { return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value); }
function renderProducts() {
  const term = state.search.toLowerCase();
  const shown = state.products.filter(p => (state.category === 'All' || p.category === state.category) && `${p.name} ${p.category}`.toLowerCase().includes(term));
  $('#product-grid').innerHTML = shown.map((p, index) => `<article class="product-card"><div class="product-image ${index % 2 ? 'alt' : ''}"><img src="${p.image}" alt="${p.name}" onerror="this.hidden=true; this.nextElementSibling.hidden=false"><span hidden>${p.emoji}</span></div><div class="product-info"><p>${p.category}</p><h3>${p.name}</h3><div class="product-bottom"><strong>${money(p.price)}</strong><button class="add" data-id="${p.id}">Add to bag</button></div></div></article>`).join('') || '<p>No products match your search.</p>';
}
function renderFilters() {
  const categories = ['All', ...new Set(state.products.map(p => p.category))];
  $('#filters').innerHTML = categories.map(c => `<button class="filter ${c === state.category ? 'active' : ''}" data-category="${c}">${c}</button>`).join('');
}
function showToast(message) { const toast = $('#toast'); toast.textContent = message; toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), 2500); }
function toggleCart(open) { $('#cart-panel').classList.toggle('open', open); $('#overlay').classList.toggle('open', open); $('#cart-panel').setAttribute('aria-hidden', String(!open)); }
async function refreshCart() {
  const cart = await api('/api/cart');
  $('#cart-count').textContent = cart.count;
  $('#cart-total').textContent = money(cart.total);
  $('#cart-items').innerHTML = cart.items.length ? cart.items.map(item => `<div class="cart-item"><div class="cart-thumbnail"><img src="${item.image}" alt="" onerror="this.hidden=true; this.nextElementSibling.hidden=false"><span hidden>${item.emoji}</span></div><div><h3>${item.name}</h3><p>${money(item.price)}</p><div class="quantity"><button data-change="-1" data-id="${item.id}">−</button><span>${item.quantity}</span><button data-change="1" data-id="${item.id}">+</button></div></div><div><strong>${money(item.line_total)}</strong><button class="remove" data-remove="${item.id}">Remove</button></div></div>`).join('') : '<p class="empty">Your bag is waiting for something lovely.</p>';
}
async function changeQuantity(id, amount) {
  const cart = await api('/api/cart'); const item = cart.items.find(i => i.id === id);
  if (item) await api(`/api/cart/${id}`, { method: 'PATCH', body: JSON.stringify({ quantity: item.quantity + amount }) });
  refreshCart();
}
document.addEventListener('click', async (event) => {
  const add = event.target.closest('.add'); const filter = event.target.closest('.filter');
  try {
    if (add) { await api('/api/cart', { method: 'POST', body: JSON.stringify({ product_id: Number(add.dataset.id) }) }); await refreshCart(); showToast('Added to your bag.'); }
    if (filter) { state.category = filter.dataset.category; renderFilters(); renderProducts(); }
    if (event.target.dataset.change) changeQuantity(Number(event.target.dataset.id), Number(event.target.dataset.change));
    if (event.target.dataset.remove) { await api(`/api/cart/${event.target.dataset.remove}`, { method: 'PATCH', body: JSON.stringify({ quantity: 0 }) }); refreshCart(); }
  } catch (error) { showToast(error.message); }
});
$('#search').addEventListener('input', event => { state.search = event.target.value; renderProducts(); });
$('.cart-toggle').addEventListener('click', () => toggleCart(true));
$('#close-cart').addEventListener('click', () => toggleCart(false));
$('#overlay').addEventListener('click', () => toggleCart(false));
$('#checkout').addEventListener('click', async () => { try { const result = await api('/api/checkout', { method: 'POST' }); await refreshCart(); toggleCart(false); showToast(result.message); } catch (error) { showToast(error.message); } });
(async function init() { state.products = await api('/api/products'); renderFilters(); renderProducts(); refreshCart(); })();
