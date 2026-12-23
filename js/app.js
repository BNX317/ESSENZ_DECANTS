import { perfumes, reviews, WHATSAPP_NUMBER } from './data.js';

const CATEGORY_LABELS = {
  designer: 'Diseñador',
  arab: 'Árabes',
  nicho: 'Nicho'
};
const CATEGORY_ORDER = ['nicho', 'designer', 'arab'];
const CART_STORAGE_KEY = 'essenz-decants-cart-v1';

const elements = {
  productGrid: document.querySelector('#productGrid'),
  catalogCount: document.querySelector('#catalogCount'),
  searchInput: document.querySelector('#searchInput'),
  filterButtons: [...document.querySelectorAll('[data-filter]')],
  emptyState: document.querySelector('#emptyState'),
  clearFiltersButton: document.querySelector('#clearFiltersButton'),
  productDialog: document.querySelector('#productDialog'),
  dialogContent: document.querySelector('#dialogContent'),
  closeProductDialog: document.querySelector('#closeProductDialog'),
  openCartButton: document.querySelector('#openCartButton'),
  cartBackdrop: document.querySelector('#cartBackdrop'),
  closeCartButton: document.querySelector('#closeCartButton'),
  cartCount: document.querySelector('#cartCount'),
  drawerCount: document.querySelector('#drawerCount'),
  cartItems: document.querySelector('#cartItems'),
  cartEmpty: document.querySelector('#cartEmpty'),
  cartFooter: document.querySelector('#cartFooter'),
  cartTotal: document.querySelector('#cartTotal'),
  checkoutButton: document.querySelector('#checkoutButton'),
  clearCartButton: document.querySelector('#clearCartButton'),
  continueShoppingButton: document.querySelector('#continueShoppingButton'),
  reviewsGrid: document.querySelector('#reviewsGrid'),
  reviewsCount: document.querySelector('#reviewsCount'),
  lightbox: document.querySelector('#lightbox'),
  lightboxImage: document.querySelector('#lightboxImage'),
  lightboxCaption: document.querySelector('#lightboxCaption'),
  closeLightbox: document.querySelector('#closeLightbox'),
  lightboxPrev: document.querySelector('#lightboxPrev'),
  lightboxNext: document.querySelector('#lightboxNext'),
  toast: document.querySelector('#toast'),
  currentYear: document.querySelector('#currentYear')
};

let activeFilter = 'all';
let selectedProduct = null;
let selectedSize = null;
let lastFocusedElement = null;
let toastTimer = null;
let activeLightboxItems = [];
let activeLightboxIndex = 0;
let cart = loadCart();

function escapeHTML(value = '') {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function normalizeText(value = '') {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es-MX')
    .trim();
}

function formatMoney(amount, currency = 'MXN') {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0
  }).format(Number(amount) || 0);
}

function getSizes(product) {
  return Object.entries(product.sizes || {})
    .map(([ml, price]) => ({ ml: Number(ml), price: Number(price) }))
    .filter((size) => Number.isFinite(size.ml) && Number.isFinite(size.price))
    .sort((a, b) => a.ml - b.ml);
}

function getStartingPrice(product) {
  const prices = getSizes(product).map((size) => size.price);
  return prices.length ? Math.min(...prices) : null;
}

function getProductById(id) {
  return perfumes.find((product) => product.id === id);
}

function loadCart() {
  try {
    const stored = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');
    if (!Array.isArray(stored)) return [];
    return stored
      .filter((item) => item && typeof item.productId === 'string')
      .map((item) => ({
        productId: item.productId,
        size: String(item.size),
        quantity: Math.max(1, Math.min(99, Number.parseInt(item.quantity, 10) || 1))
      }))
      .filter((item) => {
        const product = getProductById(item.productId);
        return product && product.available && product.sizes[item.size] !== undefined;
      });
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    showToast('No se pudo guardar tu selección en este navegador.');
  }
}

function getVisibleProducts() {
  return perfumes.filter((product) => product.visible === true);
}

function renderProducts() {
  const query = normalizeText(elements.searchInput.value);
  const categoryProducts = getVisibleProducts()
    .filter((product) => activeFilter === 'all' || product.category === activeFilter)
    .filter((product) => {
      if (!query) return true;
      return normalizeText(`${product.name} ${product.brand} ${product.gender}`).includes(query);
    })
    .sort((a, b) => {
      const categoryDifference = CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category);
      if (categoryDifference !== 0) return categoryDifference;
      return perfumes.indexOf(a) - perfumes.indexOf(b);
    });

  elements.productGrid.innerHTML = categoryProducts.map(productCardTemplate).join('');
  elements.productGrid.setAttribute('aria-busy', 'false');
  elements.emptyState.hidden = categoryProducts.length > 0;
  elements.productGrid.hidden = categoryProducts.length === 0;
  elements.catalogCount.textContent = `${categoryProducts.length} ${categoryProducts.length === 1 ? 'fragancia' : 'fragancias'} ${query || activeFilter !== 'all' ? 'encontradas' : 'disponibles'}`;
}

function productCardTemplate(product) {
  const startingPrice = getStartingPrice(product);
  const categoryLabel = CATEGORY_LABELS[product.category] || 'Fragancia';
  const priceMarkup = startingPrice === null
    ? '<span class="product-price">Consultar</span>'
    : `<span class="product-price">${formatMoney(startingPrice, product.currency)}</span>`;
  const stockMarkup = product.available ? '' : '<span class="product-out">AGOTADO</span>';
  const imageAlt = `Fragancia ${product.name}`;

  return `
    <article class="product-card">
      <button class="product-card-button" type="button" data-product-id="${escapeHTML(product.id)}" aria-label="Ver detalles de ${escapeHTML(product.name)}">
        <span class="product-image-wrap">
          <span class="product-type">${escapeHTML(categoryLabel)}</span>
          ${stockMarkup}
          <img class="product-image" src="${escapeHTML(product.image)}" alt="${escapeHTML(imageAlt)}" loading="lazy" decoding="async">
        </span>
        <span class="product-card-content">
          <span class="product-brand">${escapeHTML(product.brand)}</span>
          <span class="product-name">${escapeHTML(product.name)}</span>
          <span class="product-card-bottom">
            <span class="product-price-label">Desde ${priceMarkup}</span>
            <span class="product-open">Ver opciones <span aria-hidden="true">→</span></span>
          </span>
        </span>
      </button>
    </article>
  `;
}

function setActiveFilter(filter) {
  activeFilter = filter;
  elements.filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === filter;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
  renderProducts();
}

function syncScrollLock() {
  const hasOpenLayer = !elements.productDialog.hidden || !elements.cartBackdrop.hidden || !elements.lightbox.hidden;
  document.body.classList.toggle('is-locked', hasOpenLayer);
}

function openProduct(productId, triggerElement) {
  const product = getProductById(productId);
  if (!product) return;

  selectedProduct = product;
  selectedSize = null;
  lastFocusedElement = triggerElement || document.activeElement;
  renderProductDialog();
  elements.productDialog.hidden = false;
  syncScrollLock();
  elements.closeProductDialog.focus();
}

function renderProductDialog() {
  if (!selectedProduct) return;
  const product = selectedProduct;
  const sizes = getSizes(product);
  const categoryLabel = CATEGORY_LABELS[product.category] || 'Fragancia';
  const availableSizes = product.available
    ? sizes.map((size) => `
        <button class="size-button ${selectedSize === String(size.ml) ? 'is-selected' : ''}" type="button" data-size="${size.ml}" aria-pressed="${selectedSize === String(size.ml)}">
          <strong>${size.ml} ml</strong><small>${formatMoney(size.price, product.currency)}</small>
        </button>
      `).join('')
    : '';
  const currentSize = sizes.find((size) => String(size.ml) === selectedSize);
  const chosenPrice = currentSize ? formatMoney(currentSize.price, product.currency) : 'Selecciona una presentación';
  const mainImage = escapeHTML(product.image);
  const detailImage = escapeHTML(product.imageDetail || product.image);
  const infoMarkup = product.available
    ? `
      <p class="size-heading">Elige tu presentación</p>
      <div class="size-options" role="group" aria-label="Presentaciones disponibles">${availableSizes}</div>
      <div class="selected-price"><span>Precio de la presentación</span><strong id="selectedPrice">${chosenPrice}</strong></div>
      <div class="dialog-actions">
        <button class="button button-primary" id="addToCartButton" type="button" ${currentSize ? '' : 'disabled'}>Agregar a mi selección <span aria-hidden="true">＋</span></button>
        <button class="dialog-secondary" id="buyNowButton" type="button" ${currentSize ? '' : 'disabled'}>O pedir solo esta fragancia por WhatsApp ↗</button>
      </div>
      <p class="dialog-stock-note">Las presentaciones y precios pueden variar según la fragancia. Tu pedido se confirma directamente por WhatsApp.</p>
    `
    : `
      <div class="dialog-out-of-stock">Esta fragancia aparece agotada en el catálogo actual.</div>
      <div class="dialog-actions"><button class="button button-outline" id="askAvailabilityButton" type="button">Consultar próxima disponibilidad ↗</button></div>
    `;

  elements.dialogContent.innerHTML = `
    <div class="dialog-visual">
      <img class="dialog-main-image" src="${mainImage}" alt="${escapeHTML(product.name)}" decoding="async">
      <img class="dialog-detail-image" src="${detailImage}" alt="Información visual de ${escapeHTML(product.name)}" loading="lazy" decoding="async" data-zoom-src="${detailImage}">
    </div>
    <div class="dialog-info">
      <p class="eyebrow"><span></span> ${escapeHTML(categoryLabel)}</p>
      <h2 id="dialogProductName">${escapeHTML(product.name)}</h2>
      <p class="dialog-brand" id="dialogProductBrand">${escapeHTML(product.brand)} · ${escapeHTML(product.gender)}</p>
      <p class="dialog-description">Elige la presentación que prefieras. Revisa el precio antes de agregarla a tu selección.</p>
      ${infoMarkup}
    </div>
  `;
}

function closeProduct() {
  if (elements.productDialog.hidden) return;
  elements.productDialog.hidden = true;
  selectedProduct = null;
  selectedSize = null;
  syncScrollLock();
  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') lastFocusedElement.focus();
}

function addSelectedProduct() {
  if (!selectedProduct || !selectedSize || !selectedProduct.available) return;
  const existing = cart.find((item) => item.productId === selectedProduct.id && item.size === selectedSize);
  if (existing) existing.quantity = Math.min(99, existing.quantity + 1);
  else cart.push({ productId: selectedProduct.id, size: selectedSize, quantity: 1 });

  saveCart();
  renderCart();
  const name = selectedProduct.name;
  closeProduct();
  showToast(`${name} se agregó a tu selección.`);
}

function createWhatsAppUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function askAboutProduct(product, size = null) {
  const message = size
    ? `Hola, me interesa pedir ${product.name} en presentación de ${size} ml. ¿Me puedes confirmar disponibilidad y detalles?`
    : `Hola, me interesa ${product.name}. ¿Me puedes avisar cuándo estará disponible nuevamente?`;
  window.open(createWhatsAppUrl(message), '_blank', 'noopener,noreferrer');
}

function getCartSummary() {
  return cart.map((item) => {
    const product = getProductById(item.productId);
    if (!product) return null;
    const price = Number(product.sizes[item.size]);
    if (!Number.isFinite(price)) return null;
    return { ...item, product, price, subtotal: price * item.quantity };
  }).filter(Boolean);
}

function renderCart() {
  const summary = getCartSummary();
  const itemCount = summary.reduce((total, item) => total + item.quantity, 0);
  const total = summary.reduce((sum, item) => sum + item.subtotal, 0);

  elements.cartCount.textContent = String(itemCount);
  elements.drawerCount.textContent = `(${itemCount})`;
  elements.cartEmpty.hidden = summary.length > 0;
  elements.cartFooter.hidden = summary.length === 0;
  elements.cartItems.hidden = summary.length === 0;

  elements.cartItems.innerHTML = summary.map((item) => `
    <article class="cart-line">
      <img class="cart-line-image" src="${escapeHTML(item.product.image)}" alt="" loading="lazy">
      <div class="cart-line-info">
        <p class="cart-line-brand">${escapeHTML(item.product.brand)}</p>
        <h3 class="cart-line-name">${escapeHTML(item.product.name)}</h3>
        <p class="cart-line-size">${escapeHTML(item.size)} ml · ${formatMoney(item.price, item.product.currency)} c/u</p>
        <div class="cart-quantity" aria-label="Cantidad">
          <button type="button" data-cart-action="decrease" data-product-id="${escapeHTML(item.productId)}" data-size="${escapeHTML(item.size)}" aria-label="Reducir cantidad">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-cart-action="increase" data-product-id="${escapeHTML(item.productId)}" data-size="${escapeHTML(item.size)}" aria-label="Aumentar cantidad">＋</button>
        </div>
      </div>
      <div class="cart-line-end">
        <strong class="cart-line-price">${formatMoney(item.subtotal, item.product.currency)}</strong>
        <button class="remove-line" type="button" data-cart-action="remove" data-product-id="${escapeHTML(item.productId)}" data-size="${escapeHTML(item.size)}">Quitar</button>
      </div>
    </article>
  `).join('');

  elements.cartTotal.textContent = formatMoney(total);
  const orderLines = summary.map((item) => `• ${item.product.name} — ${item.size} ml × ${item.quantity}: ${formatMoney(item.subtotal, item.product.currency)}`);
  const message = [
    'Hola, quiero realizar este pedido en ESSENZ DECANTS:',
    '',
    ...orderLines,
    '',
    `Total estimado: ${formatMoney(total)}`,
    '',
    '¿Me pueden confirmar disponibilidad y detalles de entrega?'
  ].join('\n');
  elements.checkoutButton.href = createWhatsAppUrl(message);
  saveCart();
}

function openCart() {
  lastFocusedElement = document.activeElement;
  elements.cartBackdrop.hidden = false;
  syncScrollLock();
  elements.closeCartButton.focus();
}

function closeCart() {
  if (elements.cartBackdrop.hidden) return;
  elements.cartBackdrop.hidden = true;
  syncScrollLock();
  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') lastFocusedElement.focus();
}

function updateCartItem(productId, size, action) {
  const index = cart.findIndex((item) => item.productId === productId && item.size === size);
  if (index < 0) return;
  if (action === 'remove') cart.splice(index, 1);
  if (action === 'increase') cart[index].quantity = Math.min(99, cart[index].quantity + 1);
  if (action === 'decrease') {
    cart[index].quantity -= 1;
    if (cart[index].quantity <= 0) cart.splice(index, 1);
  }
  renderCart();
}

function renderReviews() {
  elements.reviewsCount.textContent = `${reviews.length} experiencias`;
  elements.reviewsGrid.innerHTML = reviews.map((src, index) => `
    <button class="review-card" type="button" data-review-index="${index}" aria-label="Ampliar experiencia de cliente ${index + 1}">
      <img src="${escapeHTML(src)}" alt="Reseña de cliente ${index + 1}" loading="lazy" decoding="async">
    </button>
  `).join('');
}

function openLightbox(items, index, captionPrefix = 'Experiencia de cliente') {
  if (!items.length) return;
  activeLightboxItems = items;
  activeLightboxIndex = Math.max(0, Math.min(index, items.length - 1));
  updateLightbox(captionPrefix);
  elements.lightbox.hidden = false;
  syncScrollLock();
  elements.closeLightbox.focus();
}

function updateLightbox(captionPrefix = 'Experiencia de cliente') {
  const item = activeLightboxItems[activeLightboxIndex];
  if (!item) return;
  elements.lightboxImage.src = item.src;
  elements.lightboxImage.alt = item.alt || 'Imagen ampliada';
  elements.lightboxCaption.textContent = activeLightboxItems.length > 1
    ? `${captionPrefix} · ${activeLightboxIndex + 1} de ${activeLightboxItems.length}`
    : captionPrefix;
  const showArrows = activeLightboxItems.length > 1;
  elements.lightboxPrev.hidden = !showArrows;
  elements.lightboxNext.hidden = !showArrows;
}

function moveLightbox(direction) {
  if (activeLightboxItems.length < 2) return;
  activeLightboxIndex = (activeLightboxIndex + direction + activeLightboxItems.length) % activeLightboxItems.length;
  updateLightbox();
}

function closeLightbox() {
  if (elements.lightbox.hidden) return;
  elements.lightbox.hidden = true;
  elements.lightboxImage.src = '';
  syncScrollLock();
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => elements.toast.classList.remove('is-visible'), 2600);
}

function bindEvents() {
  elements.productGrid.addEventListener('click', (event) => {
    const button = event.target.closest('[data-product-id]');
    if (button) openProduct(button.dataset.productId, button);
  });

  elements.filterButtons.forEach((button) => {
    button.addEventListener('click', () => setActiveFilter(button.dataset.filter));
  });
  elements.searchInput.addEventListener('input', renderProducts);
  elements.clearFiltersButton.addEventListener('click', () => {
    elements.searchInput.value = '';
    setActiveFilter('all');
    elements.searchInput.focus();
  });

  elements.dialogContent.addEventListener('click', (event) => {
    const sizeButton = event.target.closest('[data-size]');
    if (sizeButton && selectedProduct) {
      selectedSize = sizeButton.dataset.size;
      renderProductDialog();
      elements.dialogContent.querySelector(`[data-size="${selectedSize}"]`)?.focus();
      return;
    }
    if (event.target.closest('#addToCartButton')) addSelectedProduct();
    if (event.target.closest('#buyNowButton') && selectedProduct && selectedSize) {
      askAboutProduct(selectedProduct, selectedSize);
    }
    if (event.target.closest('#askAvailabilityButton') && selectedProduct) askAboutProduct(selectedProduct);
    const zoomImage = event.target.closest('[data-zoom-src]');
    if (zoomImage) {
      openLightbox([{ src: zoomImage.dataset.zoomSrc, alt: zoomImage.alt }], 0, 'Detalle de fragancia');
    }
  });

  elements.closeProductDialog.addEventListener('click', closeProduct);
  elements.productDialog.addEventListener('click', (event) => {
    if (event.target === elements.productDialog) closeProduct();
  });

  elements.openCartButton.addEventListener('click', openCart);
  elements.closeCartButton.addEventListener('click', closeCart);
  elements.cartBackdrop.addEventListener('click', (event) => {
    if (event.target === elements.cartBackdrop) closeCart();
  });
  elements.cartItems.addEventListener('click', (event) => {
    const button = event.target.closest('[data-cart-action]');
    if (button) updateCartItem(button.dataset.productId, button.dataset.size, button.dataset.cartAction);
  });
  elements.clearCartButton.addEventListener('click', () => {
    cart = [];
    renderCart();
    showToast('Tu selección se vació.');
  });
  elements.continueShoppingButton.addEventListener('click', () => {
    closeCart();
    document.querySelector('#catalogo').scrollIntoView({ behavior: 'smooth' });
  });

  elements.reviewsGrid.addEventListener('click', (event) => {
    const button = event.target.closest('[data-review-index]');
    if (!button) return;
    const items = reviews.map((src, index) => ({ src, alt: `Reseña de cliente ${index + 1}` }));
    openLightbox(items, Number(button.dataset.reviewIndex));
  });
  elements.closeLightbox.addEventListener('click', closeLightbox);
  elements.lightboxPrev.addEventListener('click', () => moveLightbox(-1));
  elements.lightboxNext.addEventListener('click', () => moveLightbox(1));
  elements.lightbox.addEventListener('click', (event) => {
    if (event.target === elements.lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (!elements.lightbox.hidden) closeLightbox();
      else if (!elements.productDialog.hidden) closeProduct();
      else if (!elements.cartBackdrop.hidden) closeCart();
    }
    if (!elements.lightbox.hidden && event.key === 'ArrowLeft') moveLightbox(-1);
    if (!elements.lightbox.hidden && event.key === 'ArrowRight') moveLightbox(1);
  });

  const contactUrl = `https://wa.me/${WHATSAPP_NUMBER}`;
  document.querySelectorAll('#floatingWhatsApp, #footerWhatsApp').forEach((link) => { link.href = contactUrl; });
}

function initialize() {
  elements.currentYear.textContent = String(new Date().getFullYear());
  renderProducts();
  renderReviews();
  renderCart();
  bindEvents();
}

initialize();
