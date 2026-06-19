import { STORE_CONFIG } from './config.js';

const config = STORE_CONFIG;
const colors = config.colors;
const designs = config.designs;
const priceTable = config.priceTable;
const whatsappNumber = config.whatsappNumber;
const CART_BASE_PRICE = 135000;
const CART_PAIR_PROMO_PRICE = 260000;
const CART_EXTRA_SIZE_PRICE = 10000;
const CART_EXTRA_SIZES = ['2XL', '3XL'];


const state = {
  selectedColor: colors[0]?.slug || 'black',
  selectedColorName: colors[0]?.name || 'Black (Hitam)',
  selectedColorHex: colors[0]?.hex || '#1A1A1A',
  colorLocked: false,
  activeSide: 'front',
  currentSection: 'basic',
  front: { design: null, designSrc: null, designName: null, sourceType: null, x: 50, y: 40, size: 'medium', sizeScale: 30, locked: false },
  back: { design: null, designSrc: null, designName: null, sourceType: null, x: 50, y: 50, size: 'medium', sizeScale: 30, locked: false },
  cartItems: [],
  selectedSize: 'M',
  quantity: 1,
  customerName: '',
  customerWhatsapp: '',
  city: '',
  district: '',
  village: '',
  postalCode: '',
  address: '',
  customNotes: ''
};

const $ = (id) => document.getElementById(id);
const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
const formatRupiah = (value) => `Rp ${Number(value || 0).toLocaleString('id-ID')}`;
const currentColor = () => colors.find(c => c.slug === state.selectedColor) || colors[0];
const designPath = (file) => `./public/designs/${file}`;
const mockupPath = (side) => {
  const color = currentColor();
  const file = side === 'back' ? (color.backMockup || color.mockup) : color.mockup;
  return `./public/mockups/${side}/${file}`;
};
const sideLabel = (side = state.activeSide) => side === 'front' ? 'Tampak Depan' : 'Tampak Belakang';
const simpleSideLabel = (side = state.activeSide) => side === 'front' ? 'Depan' : 'Belakang';
const sizeText = (scale) => scale <= 22 ? 'Small' : scale <= 34 ? 'Medium' : scale <= 46 ? 'Large' : 'Extra Large';
const sizeKey = (scale) => sizeText(scale).toLowerCase().replace(' ', '-');
const isComplete = () => state.colorLocked && state.front.locked && state.back.locked;
const requiredAddressComplete = () => state.city.trim() && state.district.trim() && state.village.trim() && state.postalCode.trim() && state.address.trim();
const filledOrEmpty = (value, fallback = 'Belum diisi') => value && String(value).trim() ? String(value).trim() : fallback;
const sideDetail = (side) => {
  const ss = state[side];
  if (!ss.designSrc) return '-';
  return `X ${ss.x.toFixed(0)}%, Y ${ss.y.toFixed(0)}%, ${sizeText(ss.sizeScale)} (${ss.sizeScale}%)`;
};


const cloneSideState = (side) => ({
  design: state[side].design,
  designSrc: state[side].designSrc,
  designName: state[side].designName,
  sourceType: state[side].sourceType,
  x: state[side].x,
  y: state[side].y,
  size: state[side].size,
  sizeScale: state[side].sizeScale,
  locked: state[side].locked
});

const createCartItemSnapshot = () => ({
  id: `cart-${Date.now()}-${Math.random().toString(16).slice(2)}`,
  colorSlug: state.selectedColor,
  colorName: state.selectedColorName,
  colorHex: state.selectedColorHex,
  size: state.selectedSize,
  front: cloneSideState('front'),
  back: cloneSideState('back')
});

const currentSelectionPricingItem = () => ({
  colorSlug: state.selectedColor,
  colorName: state.selectedColorName,
  colorHex: state.selectedColorHex,
  size: state.selectedSize,
  front: cloneSideState('front'),
  back: cloneSideState('back')
});

const getOrderItems = (includeCurrent = true) => {
  const items = [...state.cartItems];
  if (includeCurrent && isComplete()) items.push(createCartItemSnapshot());
  return items;
};

const getPricingItems = () => {
  const items = getOrderItems(true);
  return items.length ? items : [currentSelectionPricingItem()];
};

const getItemColor = (item) => colors.find(c => c.slug === item.colorSlug) || colors[0];
const itemMockupPath = (item, side) => {
  const color = getItemColor(item);
  const file = side === 'back' ? (color.backMockup || color.mockup) : color.mockup;
  return `./public/mockups/${side}/${file}`;
};
const itemExtraPrice = (item) => CART_EXTRA_SIZES.includes(item.size) ? CART_EXTRA_SIZE_PRICE : 0;
const itemShortLabel = (item, index) => `Kaos ${index + 1}: ${item.colorName} / ${item.size}`;

const logoSectionForSide = (side = state.activeSide) => side === 'back' ? 'logoBack' : 'logoFront';
const sideFromLogoSection = (section) => section === 'logoBack' ? 'back' : 'front';
const normalizeSection = (section) => {
  if (section === 'logo') return logoSectionForSide();
  return section;
};
const normalizeSide = (side) => side === 'back' ? 'back' : 'front';

function stopInlineEvent(event) {
  if (!event) return;
  if (typeof event.preventDefault === 'function') event.preventDefault();
  if (typeof event.stopPropagation === 'function') event.stopPropagation();
}

let appNotificationCallback = null;

function showAppNotification(options = {}) {
  const config = typeof options === 'string' ? { message: options } : options;
  const backdrop = $('app-notification-backdrop');
  const title = $('app-notification-title');
  const message = $('app-notification-message');
  const eyebrow = $('app-notification-eyebrow');
  const icon = $('app-notification-icon');
  const primary = $('app-notification-primary');
  const secondary = $('app-notification-secondary');

  if (!backdrop || !title || !message || !primary) {
    console.log(config.message || config.title || 'Notification');
    if (typeof config.onClose === 'function') config.onClose(true);
    return;
  }

  appNotificationCallback = typeof config.onClose === 'function' ? config.onClose : null;
  const variant = config.variant || 'info';
  const iconName = config.icon || (variant === 'success' ? 'check-circle-2' : variant === 'warning' ? 'triangle-alert' : 'info');

  eyebrow.textContent = config.eyebrow || (variant === 'success' ? 'Berhasil' : variant === 'warning' ? 'Perhatian' : 'Info');
  title.textContent = config.title || (variant === 'success' ? 'Berhasil diproses' : 'Notifikasi');
  message.textContent = config.message || '';
  primary.textContent = config.primaryLabel || 'OK';
  icon.className = `app-notification-icon ${variant}`;
  icon.innerHTML = `<i data-lucide="${iconName}" class="h-5 w-5"></i>`;

  if (secondary) {
    secondary.textContent = config.secondaryLabel || 'Tutup';
    secondary.classList.toggle('hidden', !config.showSecondary);
  }

  backdrop.classList.add('show');
  backdrop.setAttribute('aria-hidden', 'false');
  document.body.classList.add('notification-open');
  refreshIcons();
}

function notifyUser(message, options = {}) {
  showAppNotification({ message, ...options });
}

function closeAppNotification(confirmed = true) {
  const backdrop = $('app-notification-backdrop');
  if (backdrop) {
    backdrop.classList.remove('show');
    backdrop.setAttribute('aria-hidden', 'true');
  }
  document.body.classList.remove('notification-open');

  const callback = appNotificationCallback;
  appNotificationCallback = null;
  if (typeof callback === 'function') {
    setTimeout(() => callback(Boolean(confirmed)), 120);
  }
}

function resolveSideArg(sideOrEvent = state.activeSide, maybeEvent = null) {
  if (sideOrEvent && typeof sideOrEvent !== 'string') {
    return { side: state.activeSide, event: sideOrEvent };
  }
  return { side: normalizeSide(sideOrEvent || state.activeSide), event: maybeEvent };
}

function init() {
  renderColorOptions();
  renderSizeOptions();
  renderDesignOptions();
  bindPreviewCards();
  updateShirtColor(state.selectedColor, true);
  selectSize(state.selectedSize, true);
  updateColorLockUI();
  switchShirtSide('front', true);
  openCustomizerSection('basic');
  enableDragLogo();
  calculateTotal();
  renderOrderSummary();
  updateStepper();
  updateCheckoutButton();
  refreshIcons();
}

function refreshIcons() {
  if (window.lucide) window.lucide.createIcons();
}

function sectionKeyFromPanelId(id) {
  return ({ 'panel-basic': 'basic', 'panel-logo': logoSectionForSide(), 'panel-final': 'final' })[id] || id;
}

function openPanel(id) {
  openCustomizerSection(sectionKeyFromPanelId(id));
}

function updateLogoSectionCopy() {
  const isBack = state.activeSide === 'back';
  const title = $('panel-logo-title');
  const note = $('logo-section-note');
  const positionLabel = $('position-side-label');
  if (title) title.textContent = isBack ? '3. Atur Logo Belakang' : '2. Atur Logo Depan';
  if (note) note.textContent = isBack
    ? 'Pilih design untuk area belakang, lalu atur ukuran dan posisinya sampai pas.'
    : 'Pilih design untuk area depan, lalu atur ukuran dan posisinya sampai pas.';
  if (positionLabel) positionLabel.textContent = simpleSideLabel();
}

function openCustomizerSection(section = 'basic', shouldScroll = false) {
  const requested = normalizeSection(section);
  const allowed = ['basic', 'logoFront', 'logoBack', 'final'];
  const next = allowed.includes(requested) ? requested : 'basic';

  if (next === 'logoFront' || next === 'logoBack') {
    switchShirtSide(sideFromLogoSection(next), true);
  }

  state.currentSection = next;

  if (next === 'basic' || next === 'final') {
    document.body.classList.remove('mobile-tools-open');
  }

  const panelMap = {
    basic: 'panel-basic',
    logoFront: 'panel-logo',
    logoBack: 'panel-logo',
    final: 'panel-final'
  };
  const activePanel = panelMap[next];
  ['panel-basic', 'panel-logo', 'panel-final'].forEach(id => {
    const panel = $(id);
    if (!panel) return;
    panel.open = true;
    panel.classList.toggle('is-hidden', id !== activePanel);
  });

  const stageMap = {
    basic: 'stage-basic',
    logoFront: 'stage-logo-front',
    logoBack: 'stage-logo-back',
    final: 'stage-final'
  };
  Object.entries(stageMap).forEach(([key, id]) => {
    const btn = $(id);
    if (btn) btn.classList.toggle('active', key === next);
  });

  const workspace = $('workspace-card');
  if (workspace) {
    workspace.classList.remove('basic-mode', 'logo-front-mode', 'logo-back-mode', 'final-mode');
    workspace.classList.add(next === 'logoFront' ? 'logo-front-mode' : next === 'logoBack' ? 'logo-back-mode' : `${next}-mode`);
  }

  updateLogoSectionCopy();
  renderEditorPreviews();
  updateStepper();
  refreshIcons();

  if (shouldScroll) {
    const target = next === 'final' ? 'panel-final' : panelMap[next];
    scrollToElement(target);
  }
}

function scrollToElement(id) {
  const element = $(id);
  if (!element) return;
  const desktop = window.matchMedia('(min-width: 1024px)').matches;
  const compactSectionTarget = ['panel-basic', 'panel-logo', 'panel-final'].includes(id);
  const target = desktop && compactSectionTarget ? $('customizer') : element;
  if (!target) return;
  const offset = desktop ? 54 : 68;
  const top = target.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
}

function updateStepper() {
  const steps = [
    { id: 'nav-step-1', done: state.colorLocked, active: state.currentSection === 'basic' },
    { id: 'nav-step-2', done: state.front.locked, active: state.currentSection === 'logoFront' },
    { id: 'nav-step-3', done: state.back.locked, active: state.currentSection === 'logoBack' },
    { id: 'nav-step-4', done: isComplete(), active: state.currentSection === 'final' }
  ];
  steps.forEach(step => {
    const el = $(step.id);
    if (!el) return;
    el.classList.toggle('done', step.done);
    el.classList.toggle('active', step.active);
  });
}

function renderColorOptions() {
  const select = $('base_colour');
  const palette = $('color-palette');
  if (!select || !palette) return;
  select.innerHTML = '';
  palette.innerHTML = '';
  colors.forEach(color => {
    const option = document.createElement('option');
    option.value = color.slug;
    option.textContent = color.name;
    select.appendChild(option);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'color-dot-button';
    btn.dataset.slug = color.slug;
    btn.style.background = color.hex;
    btn.title = color.name;
    btn.setAttribute('aria-label', color.name);
    btn.addEventListener('click', () => updateShirtColor(color.slug));
    btn.innerHTML = `<span class="tooltip">${color.name}</span>`;
    palette.appendChild(btn);
  });
}

function renderSizeOptions() {
  const picker = $('size-picker');
  if (!picker) return;
  picker.innerHTML = '';
  config.sizes.forEach(size => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'size-chip';
    btn.dataset.size = size;
    btn.textContent = size;
    btn.addEventListener('click', () => selectSize(size));
    picker.appendChild(btn);
  });
}

function renderDesignOptions() {
  const gallery = $('design-gallery');
  if (!gallery) return;
  gallery.innerHTML = '';
  designs.forEach((design, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'design-option';
    btn.dataset.file = design.file;
    btn.dataset.index = String(index);
    btn.setAttribute('aria-label', `Pilih ${design.name}`);
    btn.addEventListener('click', () => selectDesign({ file: design.file, name: design.name, src: designPath(design.file), sourceType: 'gallery' }));
    btn.innerHTML = `<img src="${designPath(design.file)}" alt="${design.name}" class="design-thumb">`;
    gallery.appendChild(btn);
  });
}

function bindPreviewCards() {
  document.querySelectorAll('.side-preview-card').forEach(card => {
    card.addEventListener('click', (event) => {
      if (event.target?.classList?.contains('editor-logo')) return;
      const side = card.dataset.side;
      if (side) switchShirtSide(side, true);
    });
  });
}

function updateShirtColor(colorSlug, silent = false) {
  if (state.colorLocked && !silent) {
    notifyUser('Warna dan ukuran sudah dikunci. Klik Ganti Pilihan untuk mengubah.');
    return;
  }
  const color = colors.find(c => c.slug === colorSlug) || colors[0];
  state.selectedColor = color.slug;
  state.selectedColorName = color.name;
  state.selectedColorHex = color.hex;

  if ($('base_colour')) $('base_colour').value = color.slug;
  if ($('selected-color-label')) $('selected-color-label').textContent = color.name.split(' (')[0].split(' / ')[0];
  if ($('active-color-name')) $('active-color-name').textContent = color.name;
  if ($('summary-color')) $('summary-color').textContent = color.name.split(' (')[0];
  if ($('hero-shirt')) $('hero-shirt').src = `./public/mockups/front/${color.mockup}`;

  document.querySelectorAll('.color-dot-button').forEach(btn => btn.classList.toggle('active', btn.dataset.slug === color.slug));
  renderEditorPreviews();
  updateFinalPreview();
  renderOrderSummary();
}

function selectSize(size, silent = false) {
  if (state.colorLocked && !silent) {
    notifyUser('Ukuran sudah dikunci. Klik Ganti Pilihan untuk mengubah.');
    return;
  }
  state.selectedSize = size;
  if ($('selected-size-label')) $('selected-size-label').textContent = size;
  if ($('summary-shirt-size')) $('summary-shirt-size').textContent = size;
  if ($('locked-size')) $('locked-size').value = size;
  document.querySelectorAll('.size-chip').forEach(btn => btn.classList.toggle('active', btn.dataset.size === size));
  calculateTotal();
  renderOrderSummary();
}

function lockShirtColor() {
  state.colorLocked = true;
  updateColorLockUI();
  openCustomizerSection('logoFront', true);
  animateCard();
}

function editShirtColor() {
  state.colorLocked = false;
  state.front.locked = false;
  state.back.locked = false;
  updateColorLockUI();
  updateFinalPreview();
  updateCheckoutButton();
  openCustomizerSection('basic', true);
}

function updateColorLockUI() {
  const status = $('color-lock-status');
  if (status) {
    status.textContent = state.colorLocked ? 'Siap lanjut' : 'Pilih dulu';
    status.className = state.colorLocked ? 'status-pill ok' : 'status-pill warn';
  }
  if ($('color-lock-btn')) $('color-lock-btn').disabled = state.colorLocked;
  if ($('color-edit-btn')) $('color-edit-btn').classList.toggle('hidden', !state.colorLocked);
  document.querySelectorAll('.color-dot-button').forEach(btn => {
    btn.disabled = state.colorLocked;
    btn.classList.toggle('locked', state.colorLocked);
  });
  document.querySelectorAll('.size-chip').forEach(btn => {
    btn.disabled = state.colorLocked;
    btn.classList.toggle('locked', state.colorLocked);
  });
  renderEditorPreviews();
  updateStepper();
  refreshIcons();
}

function switchShirtSide(side, silent = false) {
  state.activeSide = side;
  const ss = state[side];
  if ($('summary-side')) $('summary-side').textContent = simpleSideLabel(side);
  if ($('lock-btn')) $('lock-btn').innerHTML = `<i data-lucide="lock" class="h-4 w-4"></i> Lock ${simpleSideLabel(side)}`;
  if ($('mobile-lock-btn')) $('mobile-lock-btn').textContent = `Lock ${simpleSideLabel(side)}`;
  if ($('position-side-label')) $('position-side-label').textContent = simpleSideLabel(side);
  document.querySelectorAll('.side-chip').forEach(btn => {
    const thisSide = btn.dataset.side;
    btn.classList.toggle('active', thisSide === side);
    btn.classList.toggle('locked', Boolean(thisSide && state[thisSide]?.locked));
  });
  if ($('logo-size-range')) $('logo-size-range').value = ss.sizeScale;
  if ($('logo-x-range')) $('logo-x-range').value = ss.x;
  if ($('logo-y-range')) $('logo-y-range').value = ss.y;
  renderLogoOverlay();
  highlightSelectedDesign();
  updateLogoSectionCopy();
  if (!silent && state.currentSection !== 'final' && state.colorLocked) openCustomizerSection(logoSectionForSide(side));
  refreshIcons();
}

function selectDesign({ file = null, name, src, sourceType }) {
  if (!state.colorLocked) {
    notifyUser('Pilih warna dan ukuran dulu sebelum lanjut custom logo.');
    openCustomizerSection('basic', true);
    return;
  }
  const ss = state[state.activeSide];
  if (ss.locked) {
    notifyUser(`${sideLabel()} sudah di-lock. Klik Edit kalau mau ubah lagi.`);
    return;
  }
  ss.design = file || src;
  ss.designSrc = src;
  ss.designName = name;
  ss.sourceType = sourceType;
  renderLogoOverlay();
  highlightSelectedDesign();
  renderOrderSummary();
}

function clearCurrentDesign() {
  const ss = state[state.activeSide];
  if (ss.locked) {
    notifyUser(`${sideLabel()} sudah di-lock. Klik Edit kalau mau ubah lagi.`);
    return;
  }
  ss.design = null;
  ss.designSrc = null;
  ss.designName = null;
  ss.sourceType = null;
  renderLogoOverlay();
  highlightSelectedDesign();
  renderOrderSummary();
}

function highlightSelectedDesign() {
  const ss = state[state.activeSide];
  document.querySelectorAll('.design-option').forEach(btn => {
    btn.classList.toggle('active', ss.sourceType === 'gallery' && btn.dataset.file === ss.design);
  });
}

function renderEditorSide(side) {
  const ss = state[side];
  const shirt = $(`editor-${side}-shirt`);
  const logo = $(`editor-${side}-logo`);
  const hint = $(`empty-logo-hint-${side}`);
  const card = $(`preview-card-${side}`);
  const badge = $(`${side}-lock-badge`);

  if (shirt) shirt.src = mockupPath(side);
  if (logo && hint) {
    if (ss.designSrc) {
      logo.src = ss.designSrc;
      logo.classList.remove('hidden');
      hint.classList.add('hidden');
    } else {
      logo.removeAttribute('src');
      logo.classList.add('hidden');
      hint.classList.remove('hidden');
    }
    logo.style.left = `${ss.x}%`;
    logo.style.top = `${ss.y}%`;
    logo.style.width = `${ss.sizeScale}%`;
    logo.classList.toggle('locked', ss.locked);
  }
  if (card) {
    card.classList.toggle('active', state.activeSide === side);
    card.classList.toggle('locked', ss.locked);
  }
  if (badge) {
    badge.innerHTML = ss.locked ? '<i data-lucide="lock" class="h-3 w-3"></i> Locked' : '<i data-lucide="unlock" class="h-3 w-3"></i> Unlocked';
    badge.classList.toggle('locked', ss.locked);
  }
}

function renderEditorPreviews() {
  renderEditorSide('front');
  renderEditorSide('back');
}

function renderLogoOverlay() {
  const ss = state[state.activeSide];
  renderEditorPreviews();

  if ($('summary-design')) $('summary-design').textContent = ss.designName || 'Belum dipilih';
  if ($('summary-logo-size')) $('summary-logo-size').textContent = sizeText(ss.sizeScale);
  if ($('logo-size-label')) $('logo-size-label').textContent = sizeText(ss.sizeScale);
  if ($('summary-lock')) $('summary-lock').textContent = ss.locked ? 'Locked' : 'Unlocked';
  if ($('summary-lock')) $('summary-lock').className = ss.locked ? 'status-pill ok' : 'status-pill';
  updateFinalPreview();
  updateMobileActionBar();
  refreshIcons();
}

function enableDragLogo() {
  document.querySelectorAll('.editor-logo').forEach(logo => {
    let dragging = false;
    let dragSide = logo.dataset.side || 'front';

    logo.addEventListener('pointerdown', (event) => {
      dragSide = logo.dataset.side || state.activeSide;
      switchShirtSide(dragSide, true);
      const ss = state[dragSide];
      if (!ss.designSrc || ss.locked) return;
      dragging = true;
      logo.setPointerCapture(event.pointerId);
      event.preventDefault();
    });

    logo.addEventListener('pointermove', (event) => {
      if (!dragging) return;
      const ss = state[dragSide];
      if (ss.locked) return;
      const preview = $(`editor-preview-${dragSide}`);
      if (!preview) return;
      const rect = preview.getBoundingClientRect();
      ss.x = Math.min(82, Math.max(18, ((event.clientX - rect.left) / rect.width) * 100));
      ss.y = Math.min(84, Math.max(18, ((event.clientY - rect.top) / rect.height) * 100));
      if ($('logo-x-range')) $('logo-x-range').value = ss.x;
      if ($('logo-y-range')) $('logo-y-range').value = ss.y;
      renderLogoOverlay();
      renderOrderSummary();
    });

    const endDrag = (event) => {
      dragging = false;
      try { logo.releasePointerCapture(event.pointerId); } catch (error) {}
    };
    logo.addEventListener('pointerup', endDrag);
    logo.addEventListener('pointercancel', () => { dragging = false; });
  });
}

function updateLogoSize(value) {
  const ss = state[state.activeSide];
  if (ss.locked) {
    if ($('logo-size-range')) $('logo-size-range').value = ss.sizeScale;
    notifyUser('Design sudah dikunci. Klik Edit untuk mengubah.');
    return;
  }
  ss.sizeScale = Number(value);
  ss.size = sizeKey(ss.sizeScale);
  renderLogoOverlay();
  renderOrderSummary();
}

function updateLogoPosition(axis, value) {
  const ss = state[state.activeSide];
  if (ss.locked) {
    const range = $(axis === 'x' ? 'logo-x-range' : 'logo-y-range');
    if (range) range.value = ss[axis];
    notifyUser('Design sudah dikunci. Klik Edit untuk mengubah posisi.');
    return;
  }
  ss[axis] = Number(value);
  renderLogoOverlay();
  renderOrderSummary();
}

function applyLogoShortcut(type) {
  const ss = state[state.activeSide];
  if (ss.locked) {
    notifyUser('Design sudah dikunci. Klik Edit untuk mengubah posisi.');
    return;
  }
  const positions = {
    leftChest: { x: 39, y: 36, sizeScale: 20 },
    centerChest: { x: 50, y: state.activeSide === 'front' ? 39 : 50, sizeScale: state.activeSide === 'front' ? 30 : 42 },
    backCenter: { x: 50, y: 50, sizeScale: 42 }
  };
  Object.assign(ss, positions[type]);
  ss.size = sizeKey(ss.sizeScale);
  if ($('logo-size-range')) $('logo-size-range').value = ss.sizeScale;
  if ($('logo-x-range')) $('logo-x-range').value = ss.x;
  if ($('logo-y-range')) $('logo-y-range').value = ss.y;
  renderLogoOverlay();
  renderOrderSummary();
}

function resetLogoPosition() {
  const ss = state[state.activeSide];
  if (ss.locked) {
    notifyUser('Design sudah dikunci. Klik Edit untuk reset.');
    return;
  }
  ss.x = 50;
  ss.y = state.activeSide === 'front' ? 40 : 50;
  ss.sizeScale = 30;
  ss.size = 'medium';
  if ($('logo-size-range')) $('logo-size-range').value = 30;
  if ($('logo-x-range')) $('logo-x-range').value = 50;
  if ($('logo-y-range')) $('logo-y-range').value = ss.y;
  renderLogoOverlay();
  renderOrderSummary();
}

function finalizeLockPreview(side) {
  const ss = state[side];
  ss.locked = true;
  closeMobileTools();
  renderLogoOverlay();
  renderOrderSummary();
  animateCard();

  if (side === 'front' && !state.back.locked) {
    openCustomizerSection('logoBack', true);
    return;
  }
  if (isComplete()) {
    openCustomizerSection('final', true);
    showCheckout(false);
  }
}

function lockPreview(sideOrEvent = state.activeSide, maybeEvent = null) {
  const resolved = resolveSideArg(sideOrEvent, maybeEvent);
  const side = resolved.side;
  stopInlineEvent(resolved.event);

  if (state.activeSide !== side) {
    switchShirtSide(side, true);
  }

  if (!state.colorLocked) {
    notifyUser('Pilih warna dan ukuran dulu sebelum lanjut custom logo.');
    openCustomizerSection('basic', true);
    return;
  }

  const ss = state[side];
  if (!ss.designSrc) {
    showAppNotification({
      title: `${simpleSideLabel(side)} dibuat polos?`,
      message: `Kamu belum memilih design untuk ${sideLabel(side)}. Lanjutkan jika memang ingin sisi ini polos tanpa logo/design.`,
      eyebrow: 'Konfirmasi design polos',
      variant: 'warning',
      icon: 'shirt',
      primaryLabel: 'Ya, lanjut polos',
      secondaryLabel: 'Pilih design dulu',
      showSecondary: true,
      onClose: (confirmed) => {
        if (confirmed) {
          finalizeLockPreview(side);
          return;
        }
        openCustomizerSection(logoSectionForSide(side), true);
      }
    });
    return;
  }

  finalizeLockPreview(side);
}

function editPreview(side = state.activeSide) {
  state[side].locked = false;
  renderLogoOverlay();
  updateCheckoutButton();
  openCustomizerSection(logoSectionForSide(side), true);
}

function updateFinalPreview() {
  const previewItem = isComplete()
    ? createCartItemSnapshot()
    : (state.cartItems[state.cartItems.length - 1] || null);

  ['front', 'back'].forEach(side => {
    const ss = previewItem ? previewItem[side] : state[side];
    const shirt = $(`final-${side}-shirt`);
    const logo = $(`final-${side}-logo`);
    const status = $(`${side}-final-status`);

    if (shirt) shirt.src = previewItem ? itemMockupPath(previewItem, side) : mockupPath(side);

    if (logo) {
      if (ss?.designSrc) {
        logo.src = ss.designSrc;
        logo.classList.remove('hidden');
        logo.style.left = `${ss.x}%`;
        logo.style.top = `${ss.y}%`;
        logo.style.width = `${ss.sizeScale}%`;
      } else {
        logo.removeAttribute('src');
        logo.classList.add('hidden');
      }
    }

    const locked = previewItem ? true : state[side].locked;
    if (status) {
      status.textContent = locked ? 'Locked' : 'Unlocked';
      status.className = locked ? 'final-card-status ok' : 'final-card-status';
    }
  });
  updateStepper();
  updateCheckoutButton();
  updateMobileActionBar();
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Gagal memuat gambar: ${src}`));
    img.src = src;
  });
}

async function drawSide(ctx, side, x, y, w, h) {
  const ss = state[side];
  const base = await loadImage(mockupPath(side));
  ctx.drawImage(base, x, y, w, h);
  if (ss.designSrc) {
    const logo = await loadImage(ss.designSrc);
    const targetW = w * (ss.sizeScale / 100);
    const naturalRatio = logo.naturalWidth ? logo.naturalHeight / logo.naturalWidth : 1;
    const targetH = targetW * naturalRatio;
    const cx = x + w * (ss.x / 100);
    const cy = y + h * (ss.y / 100);
    ctx.drawImage(logo, cx - targetW / 2, cy - targetH / 2, targetW, targetH);
  }
}

async function generatePreviewPNG(side = state.activeSide) {
  const canvas = document.createElement('canvas');
  const scale = 2;
  canvas.width = 421 * scale;
  canvas.height = 551 * scale;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f3f4f6';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await drawSide(ctx, side, 0, 0, canvas.width, canvas.height);
  const link = document.createElement('a');
  link.download = side === 'front' ? 'variantz-front-preview.png' : 'variantz-back-preview.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}

async function drawItemSide(ctx, item, side, x, y, w, h) {
  const ss = item[side];
  const base = await loadImage(itemMockupPath(item, side));
  ctx.drawImage(base, x, y, w, h);
  if (ss?.designSrc) {
    const logo = await loadImage(ss.designSrc);
    const targetW = w * (ss.sizeScale / 100);
    const naturalRatio = logo.naturalWidth ? logo.naturalHeight / logo.naturalWidth : 1;
    const targetH = targetW * naturalRatio;
    const cx = x + w * (ss.x / 100);
    const cy = y + h * (ss.y / 100);
    ctx.drawImage(logo, cx - targetW / 2, cy - targetH / 2, targetW, targetH);
  }
}

async function createFinalPreviewBlob(itemsArg = getOrderItems(true)) {
  const items = itemsArg.length ? itemsArg : [createCartItemSnapshot()];
  const scale = 2;
  const rowHeight = 560;
  const canvas = document.createElement('canvas');
  canvas.width = 980 * scale;
  canvas.height = (110 + items.length * rowHeight + 90) * scale;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#111827';
  ctx.font = `${28 * scale}px Inter, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('Variantz Store Order Preview', canvas.width / 2, 52 * scale);

  for (let index = 0; index < items.length; index += 1) {
    const item = items[index];
    const yOffset = (90 + index * rowHeight) * scale;
    const sideW = 320 * scale;
    const sideH = 419 * scale;

    ctx.fillStyle = '#ffffff';
    roundRect(ctx, 70 * scale, (yOffset - 10 * scale), 840 * scale, 500 * scale, 26 * scale);
    ctx.fill();

    ctx.fillStyle = '#16a34a';
    ctx.font = `${18 * scale}px Inter, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(itemShortLabel(item, index), 105 * scale, yOffset + 4 * scale);

    await drawItemSide(ctx, item, 'front', 130 * scale, yOffset + 34 * scale, sideW, sideH);
    await drawItemSide(ctx, item, 'back', 535 * scale, yOffset + 34 * scale, sideW, sideH);

    ctx.fillStyle = '#111827';
    ctx.font = `${15 * scale}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('Tampak Depan', 290 * scale, yOffset + 478 * scale);
    ctx.fillText('Tampak Belakang', 695 * scale, yOffset + 478 * scale);
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Gagal membuat file PNG.'));
    }, 'image/png');
  });
}

function roundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = filename;
  link.href = url;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}

async function generateCombinedPreviewPNG() {
  const orderItems = getOrderItems(true);
  if (!orderItems.length) {
    notifyUser('Lock design depan dan belakang dulu sebelum download final preview.');
    return;
  }
  try {
    const blob = await createFinalPreviewBlob(orderItems);
    downloadBlob(blob, 'variantz-order-preview.png');
  } catch (error) {
    console.error(error);
    notifyUser('Gagal membuat preview PNG. Coba gunakan file logo PNG/JPG/WebP.');
  }
}

function calculateCartTotals(items = getPricingItems()) {
  const count = items.length;
  const extras = items.reduce((sum, item) => sum + itemExtraPrice(item), 0);
  const regularSubtotal = items.reduce((sum, item) => sum + CART_BASE_PRICE + itemExtraPrice(item), 0);
  const pairCount = Math.floor(count / 2);
  const oddCount = count % 2;
  const promoBaseTotal = (pairCount * CART_PAIR_PROMO_PRICE) + (oddCount * CART_BASE_PRICE);
  const total = promoBaseTotal + extras;
  const discount = Math.max(0, regularSubtotal - total);
  return {
    count,
    pairCount,
    oddCount,
    extras,
    subtotal: regularSubtotal,
    discount,
    total
  };
}

function calculateTotal() {
  const totals = calculateCartTotals();
  if ($('order-discount')) $('order-discount').textContent = formatRupiah(totals.discount);
  if ($('order-total')) $('order-total').textContent = formatRupiah(totals.total);
  return totals;
}

function renderCartSummary(items) {
  const list = $('cart-summary-list');
  if (!list) return;
  if (!items.length) {
    list.innerHTML = '<div class="cart-empty">Belum ada kaos yang masuk keranjang.</div>';
    return;
  }

  list.innerHTML = items.map((item, index) => `
    <div class="cart-summary-item">
      <div>
        <strong>Kaos ${index + 1}</strong>
        <span>${item.colorName} · Size ${item.size}</span>
      </div>
      <small>Depan: ${item.front.designName || '-'}<br>Belakang: ${item.back.designName || '-'}</small>
    </div>
  `).join('');
}

function renderOrderSummary() {
  const orderItems = getOrderItems(true);
  const summaryItems = orderItems.length ? orderItems : [currentSelectionPricingItem()];
  const totals = calculateCartTotals(summaryItems);
  const totalQty = orderItems.length || 1;
  const firstItem = orderItems[0] || currentSelectionPricingItem();

  if ($('order-discount')) $('order-discount').textContent = formatRupiah(totals.discount);
  if ($('order-total')) $('order-total').textContent = formatRupiah(totals.total);

  const mappings = {
    'order-color': orderItems.length > 1 ? `${orderItems.length} pilihan warna` : firstItem.colorName,
    'order-size': orderItems.length > 1 ? `${orderItems.length} pilihan ukuran` : firstItem.size,
    'order-qty': `${totalQty} pcs`,
    'order-city': filledOrEmpty(state.city),
    'order-district': filledOrEmpty(state.district),
    'order-village': filledOrEmpty(state.village),
    'order-postal': filledOrEmpty(state.postalCode),
    'order-address': filledOrEmpty(state.address, 'Belum ada alamat lengkap.'),
    'order-notes': state.customNotes || 'Belum ada catatan tambahan.'
  };
  Object.entries(mappings).forEach(([id, value]) => {
    const el = $(id);
    if (el) el.textContent = value;
  });

  if ($('locked-size')) $('locked-size').value = orderItems.length > 1 ? 'Multiple' : state.selectedSize;
  if ($('quantity')) $('quantity').value = `${totalQty} pcs`;
  if ($('cart-count-label')) $('cart-count-label').textContent = `${state.cartItems.length} item di keranjang`;
  if ($('cart-promo-note')) $('cart-promo-note').textContent = totalQty >= 2
    ? `Promo aktif: ${Math.floor(totalQty / 2)} paket isi 2 kaos = ${formatRupiah(Math.floor(totalQty / 2) * CART_PAIR_PROMO_PRICE)}.`
    : 'Promo aktif untuk pembelian minimal 2 pcs: 2 kaos hanya Rp 260.000.';

  renderCartSummary(orderItems);
  updateCheckoutButton();
  return totals;
}

function resetCurrentCustomizerForNextItem() {
  const defaultColor = colors[0];
  state.selectedColor = defaultColor.slug;
  state.selectedColorName = defaultColor.name;
  state.selectedColorHex = defaultColor.hex;
  state.colorLocked = false;
  state.activeSide = 'front';
  state.currentSection = 'basic';
  state.front = { design: null, designSrc: null, designName: null, sourceType: null, x: 50, y: 40, size: 'medium', sizeScale: 30, locked: false };
  state.back = { design: null, designSrc: null, designName: null, sourceType: null, x: 50, y: 50, size: 'medium', sizeScale: 30, locked: false };
  state.selectedSize = 'M';
  state.quantity = Math.max(1, state.cartItems.length);

  updateShirtColor(defaultColor.slug, true);
  selectSize('M', true);
  switchShirtSide('front', true);
  updateColorLockUI();
  renderEditorPreviews();
  updateFinalPreview();
  renderOrderSummary();
}

function addCurrentToCart() {
  if (!isComplete()) {
    notifyUser('Selesaikan dan lock design depan + belakang dulu sebelum masuk keranjang.', {
      title: 'Custom belum lengkap',
      variant: 'warning',
      icon: 'triangle-alert',
      primaryLabel: 'Lengkapi dulu'
    });
    openCustomizerSection(state.front.locked ? 'logoBack' : 'logoFront', true);
    return;
  }

  const nextIndex = state.cartItems.length + 1;
  const snapshot = createCartItemSnapshot();
  state.cartItems.push(snapshot);
  renderOrderSummary();
  updateCheckoutButton();

  showAppNotification({
    title: `Kaos ${nextIndex} masuk keranjang`,
    message: `Keranjang sekarang berisi ${state.cartItems.length} pcs. Kamu bisa lanjut custom kaos berikutnya dengan pilihan warna, ukuran, dan design yang berbeda.`,
    eyebrow: 'Keranjang diperbarui',
    variant: 'success',
    icon: 'shopping-cart',
    primaryLabel: 'Custom kaos berikutnya',
    onClose: () => {
      resetCurrentCustomizerForNextItem();
      openCustomizerSection('basic', true);
    }
  });
}

function showCheckout(shouldScroll = true) {
  if (!isComplete() && !state.cartItems.length) {
    notifyUser('Selesaikan dan lock design depan + belakang dulu sebelum checkout.');
    openCustomizerSection(state.front.locked ? 'logoBack' : 'logoFront', true);
    return;
  }
  const checkout = $('checkout');
  if (checkout) checkout.classList.remove('hidden');
  openCustomizerSection('final');
  renderOrderSummary();
  updateCheckoutButton();
  if (shouldScroll) scrollToElement('checkout');
}

function updateCheckoutButton() {
  const btn = $('order-button');
  const cartBtn = $('cart-button');
  const hasOrderItem = state.cartItems.length > 0 || isComplete();
  const ok = hasOrderItem
    && state.customerName.trim()
    && state.customerWhatsapp.trim()
    && requiredAddressComplete();

  if (btn) btn.disabled = !ok;
  if (cartBtn) cartBtn.disabled = !isComplete();
}

function syncCheckoutField(field, value) {
  state[field] = String(value || '').trim();
  renderOrderSummary();
  updateCheckoutButton();
}

function updateQuantity(value) {
  const orderItems = getOrderItems(true);
  state.quantity = orderItems.length || Math.max(1, parseInt(value || '1', 10));
  const input = $('quantity');
  if (input) input.value = `${state.quantity} pcs`;
  calculateTotal();
  renderOrderSummary();
  updateCheckoutButton();
}

function openWhatsAppConsultation(event) {
  stopInlineEvent(event);
  const message = [
    `Halo ${config.brandName}, saya mau konsultasi dulu untuk custom kaos.`,
    '',
    `Warna yang sedang saya lihat: ${state.selectedColorName}`,
    `Ukuran sementara: ${state.selectedSize}`,
    '',
    'Saya ingin tanya detail bahan, design, harga, dan proses order.'
  ].join('\n');
  window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`, '_blank');
}

async function generateWhatsAppOrder() {
  state.customerName = $('customer-name')?.value.trim() || state.customerName;
  state.customerWhatsapp = $('customer-whatsapp')?.value.trim() || state.customerWhatsapp;
  state.city = $('customer-city')?.value.trim() || state.city;
  state.district = $('customer-district')?.value.trim() || state.district;
  state.village = $('customer-village')?.value.trim() || state.village;
  state.postalCode = $('customer-postal')?.value.trim() || state.postalCode;
  state.address = $('customer-address')?.value.trim() || state.address;
  state.customNotes = $('custom-notes')?.value.trim() || state.customNotes;

  const orderItems = getOrderItems(true);
  if (!orderItems.length) {
    notifyUser('Masukkan minimal 1 kaos yang sudah selesai di-custom.');
    return;
  }
  if (!state.customerName || !state.customerWhatsapp || !requiredAddressComplete()) {
    notifyUser('Lengkapi nama, nomor WhatsApp, kota, kecamatan, kelurahan, alamat lengkap, dan kode pos terlebih dahulu.');
    return;
  }

  const orderButton = $('order-button');
  const originalButtonHTML = orderButton?.innerHTML;
  if (orderButton) {
    orderButton.disabled = true;
    orderButton.innerHTML = '<i data-lucide="loader-circle" class="h-4 w-4"></i> Menyiapkan pesanan...';
    refreshIcons();
  }

  try {
    const totals = calculateCartTotals(orderItems);
    const itemLines = orderItems.flatMap((item, index) => [
      `Kaos ${index + 1}`,
      `Warna Kaos: ${item.colorName} (${item.colorHex})`,
      `Ukuran Terpilih: ${item.size}`,
      `Design Depan: ${item.front.designName || '-'}`,
      `Design Belakang: ${item.back.designName || '-'}`,
      ''
    ]);

    const message = [
      'Halo Variantz Store, saya ingin pesan Custom T-Shirt Design.',
      '',
      `Nama: ${state.customerName}`,
      `WhatsApp: ${state.customerWhatsapp}`,
      '',
      'Detail Pengiriman',
      `Kota/Kabupaten: ${state.city}`,
      `Kecamatan: ${state.district}`,
      `Kelurahan: ${state.village}`,
      `Kode Pos: ${state.postalCode}`,
      `Alamat Lengkap: ${state.address}`,
      '',
      'Detail Pesanan',
      `Total Kaos: ${orderItems.length} pcs`,
      ...itemLines,
      `Deskripsi Detail Custom: ${state.customNotes || 'Tidak ada'}`,
      '',
      'Detail Harga:',
      `Subtotal Normal: ${formatRupiah(totals.subtotal)}`,
      `Promo/Diskon: ${formatRupiah(totals.discount)}`,
      `Total Harga: ${formatRupiah(totals.total)}`,
      '',
      'Catatan:',
      'Promo pembelian 2 pcs menjadi Rp 260.000 berlaku per kelipatan 2 pcs, belum termasuk biaya tambahan size 2XL/3XL.',
      'Detail alamat digunakan untuk estimasi ekspedisi dan ongkos pengiriman.',
      'Saya memahami jika order dilakukan Senin-Rabu, pesanan akan diproses pada hari Kamis dan pengiriman dilakukan setiap hari Jumat.'
    ].join('\n');

    const filename = 'variantz-order-preview.png';
    const blob = await createFinalPreviewBlob(orderItems);
    const file = new File([blob], filename, { type: 'image/png' });
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: 'Variantz Store Order Preview',
        text: message,
        files: [file]
      });
      return;
    }

    downloadBlob(blob, filename);
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  } catch (error) {
    console.error(error);
    notifyUser('Gagal menyiapkan PNG final. Pesanan tetap akan diarahkan ke WhatsApp tanpa attachment otomatis.');
    const fallbackTotals = calculateCartTotals(orderItems);
    const fallbackMessage = [
      'Halo Variantz Store, saya ingin pesan Custom T-Shirt Design.',
      '',
      `Nama: ${state.customerName}`,
      `WhatsApp: ${state.customerWhatsapp}`,
      '',
      `Total Kaos: ${orderItems.length} pcs`,
      `Total Harga: ${formatRupiah(fallbackTotals.total)}`
    ].join('\n');
    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(fallbackMessage)}`, '_blank', 'noopener,noreferrer');
  } finally {
    if (orderButton && originalButtonHTML) {
      orderButton.innerHTML = originalButtonHTML;
      updateCheckoutButton();
      refreshIcons();
    }
  }
}

function updateMobileActionBar() {
  const btn = $('mobile-lock-btn');
  if (!btn) return;
  const ss = state[state.activeSide];
  btn.textContent = ss.locked ? `Edit ${simpleSideLabel()}` : `Lock ${simpleSideLabel()}`;
  btn.onclick = ss.locked ? () => editPreview() : () => lockPreview();
}


function openMobileTools(sideOrEvent = state.activeSide, maybeEvent = null) {
  const resolved = resolveSideArg(sideOrEvent, maybeEvent);
  stopInlineEvent(resolved.event);
  if (state.activeSide !== resolved.side) switchShirtSide(resolved.side, true);

  if (!state.colorLocked) {
    notifyUser('Pilih warna dan ukuran dulu sebelum lanjut custom logo.');
    openCustomizerSection('basic', true);
    return;
  }
  document.body.classList.add('mobile-tools-open');
  if (window.lucide) lucide.createIcons();
}

function closeMobileTools() {
  document.body.classList.remove('mobile-tools-open');
}

function scrollToMobileGallery(sideOrEvent = state.activeSide, maybeEvent = null) {
  const resolved = resolveSideArg(sideOrEvent, maybeEvent);
  stopInlineEvent(resolved.event);
  if (state.activeSide !== resolved.side) switchShirtSide(resolved.side, true);

  const panel = $('panel-logo');
  if (panel) panel.open = true;
  const gallery = $('design-gallery');
  if (!gallery) return;
  const offset = 64;
  const top = gallery.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
}

function animateCard() {
  const card = document.querySelector('.workspace-card');
  if (!card) return;
  card.classList.add('lock-animate');
  setTimeout(() => card.classList.remove('lock-animate'), 380);
}

window.addEventListener('DOMContentLoaded', init);
Object.assign(window, {
  updateShirtColor,
  selectSize,
  lockShirtColor,
  editShirtColor,
  switchShirtSide,
  selectDesign,
  clearCurrentDesign,
  updateLogoSize,
  updateLogoPosition,
  resetLogoPosition,
  lockPreview,
  editPreview,
  generatePreviewPNG,
  generateCombinedPreviewPNG,
  calculateTotal,
  generateWhatsAppOrder,
  addCurrentToCart,
  openWhatsAppConsultation,
  applyLogoShortcut,
  showCheckout,
  openMobileTools,
  closeAppNotification,
  closeMobileTools,
  scrollToMobileGallery,
  syncCheckoutField,
  updateQuantity,
  openCustomizerSection,
  state
});
