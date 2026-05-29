/* The Midnight Café — all JS in this file (defer-loaded) */

const el = {
  enterBtn: document.querySelector('.js-enter'),
  header: document.querySelector('.js-header'),

  tabs: Array.from(document.querySelectorAll('.js-tab')),
  menuItems: Array.from(document.querySelectorAll('.js-menu-item')),

  favCount: document.querySelector('.js-fav-count'),
  cartCount: document.querySelector('.js-cart-count'),

  cartBtn: document.querySelector('.js-cart-btn'),
  drawer: document.querySelector('.js-order-drawer'),
  drawerClose: document.querySelector('.js-drawer-close'),
  orderList: document.querySelector('.js-order-list'),
  total: document.querySelector('.js-total'),
  emptyState: document.querySelector('.js-empty'),

  moodBtns: Array.from(document.querySelectorAll('.js-mood')),

  guestbookForm: document.querySelector('.js-guestbook-form'),
  guestName: document.querySelector('.js-name'),
  guestMessage: document.querySelector('.js-message'),
  errorName: document.querySelector('.js-error-name'),
  errorMessage: document.querySelector('.js-error-message'),
  counter: document.querySelector('.js-counter'),
  entries: document.querySelector('.js-entries'),

  progressBar: document.querySelector('.js-progress-bar'),
  progressRoot: document.querySelector('.progress'),
};

let currentCategory = 'coffee';
let favouriteCount = 0;
let cartItemCount = 0;
let orderTotal = 0;

const STORAGE_KEYS = {
  mood: 'cafe-mood',
  guestbook: 'cafe-guestbook-entries',
};

function formatMoney(value) {
  return `$${value.toFixed(2)}`;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function setEnteredState() {
  document.body.classList.add('is-entered');
}

function scrollToMenu() {
  const menu = document.querySelector('#menu');
  if (!menu) return;
  menu.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function setCurrentCategory(nextCategory) {
  currentCategory = nextCategory;

  el.tabs.forEach((tab) => {
    const active = tab.dataset.category === currentCategory;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
  });

  el.menuItems.forEach((card) => {
    const matches = card.dataset.category === currentCategory;
    card.classList.toggle('is-hidden', !matches);
  });
}

function updateFavCount(delta) {
  favouriteCount += delta;
  favouriteCount = Math.max(0, favouriteCount);
  if (el.favCount) el.favCount.textContent = String(favouriteCount);
}

function toggleFavourite(card, button) {
  const isFavourited = card.classList.toggle('is-favourited');
  button.textContent = isFavourited ? '★' : '☆';
  updateFavCount(isFavourited ? 1 : -1);
}

function updateCartCount(delta) {
  cartItemCount += delta;
  cartItemCount = Math.max(0, cartItemCount);
  if (el.cartCount) el.cartCount.textContent = String(cartItemCount);
}

function setTotal(value) {
  orderTotal = Math.max(0, value);
  if (el.total) el.total.textContent = formatMoney(orderTotal);
}

function syncEmptyState() {
  const hasItems = el.orderList && el.orderList.children.length > 0;
  if (el.emptyState) el.emptyState.style.display = hasItems ? 'none' : 'block';
}

function createOrderItem(name, price) {
  const li = document.createElement('li');
  li.className = 'order-item';

  const left = document.createElement('div');

  const title = document.createElement('div');
  title.className = 'order-item__name';
  title.textContent = name;

  const money = document.createElement('div');
  money.className = 'order-item__price';
  money.textContent = formatMoney(price);

  left.appendChild(title);
  left.appendChild(money);

  const remove = document.createElement('button');
  remove.className = 'order-item__remove';
  remove.type = 'button';
  remove.setAttribute('aria-label', `Remove ${name} from order`);
  remove.textContent = '×';

  remove.addEventListener('click', () => {
    li.remove();
    updateCartCount(-1);
    setTotal(orderTotal - price);
    syncEmptyState();
  });

  li.appendChild(left);
  li.appendChild(remove);

  return li;
}

function addToOrder(card) {
  const name = card.dataset.name || 'Mystery Item';
  const price = Number(card.dataset.price || 0);

  const item = createOrderItem(name, price);
  if (el.orderList) el.orderList.appendChild(item);

  updateCartCount(1);
  setTotal(orderTotal + price);
  syncEmptyState();
}

function toggleDrawer(forceOpen) {
  if (!el.drawer) return;
  const willOpen = typeof forceOpen === 'boolean' ? forceOpen : !el.drawer.classList.contains('is-open');
  el.drawer.classList.toggle('is-open', willOpen);
}

function applyMood(mood) {
  const next = mood || 'candlelight';
  document.body.setAttribute('data-mood', next);
  localStorage.setItem(STORAGE_KEYS.mood, next);

  el.moodBtns.forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.mood === next);
  });
}

function restoreMood() {
  const stored = localStorage.getItem(STORAGE_KEYS.mood);
  if (stored) {
    applyMood(stored);
  } else {
    applyMood('candlelight');
  }
}

function updateCounter() {
  if (!el.guestMessage || !el.counter) return;
  const len = el.guestMessage.value.length;
  el.counter.textContent = `${len} / 150`;
  el.counter.classList.toggle('is-over', len > 150);
}

function clearGuestbookErrors() {
  if (el.errorName) el.errorName.textContent = '';
  if (el.errorMessage) el.errorMessage.textContent = '';
}

function validateGuestbookForm() {
  clearGuestbookErrors();
  const name = el.guestName ? el.guestName.value.trim() : '';
  const message = el.guestMessage ? el.guestMessage.value.trim() : '';

  let valid = true;

  if (!name) {
    valid = false;
    if (el.errorName) el.errorName.textContent = 'Please add your name.';
  }

  if (!message) {
    valid = false;
    if (el.errorMessage) el.errorMessage.textContent = 'Please write a message.';
  }

  if (message.length > 150) {
    valid = false;
    if (el.errorMessage) el.errorMessage.textContent = 'Message is too long (max 150 characters).';
  }

  return { valid, name, message };
}

function readGuestbookEntries() {
  const raw = localStorage.getItem(STORAGE_KEYS.guestbook);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((x) => x && typeof x === 'object')
      .map((x) => ({
        name: String(x.name || ''),
        message: String(x.message || ''),
        time: String(x.time || ''),
      }))
      .filter((x) => x.name && x.message && x.time);
  } catch {
    return [];
  }
}

function writeGuestbookEntries(entries) {
  localStorage.setItem(STORAGE_KEYS.guestbook, JSON.stringify(entries));
}

function createGuestbookEntryCard(entry) {
  const card = document.createElement('article');
  card.className = 'guestbook-entry js-reveal';

  const name = document.createElement('h4');
  name.className = 'guestbook-entry__name';
  name.textContent = entry.name;

  const message = document.createElement('p');
  message.className = 'guestbook-entry__message';
  message.textContent = entry.message;

  const time = document.createElement('p');
  time.className = 'guestbook-entry__time';
  time.textContent = entry.time;

  card.appendChild(name);
  card.appendChild(message);
  card.appendChild(time);

  return card;
}

function addEntryWithAnimation(card) {
  if (!el.entries) return;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    card.classList.add('is-revealed');
    el.entries.prepend(card);
    return;
  }

  card.classList.add('is-revealed');
  card.classList.add('is-fresh');
  el.entries.prepend(card);

  requestAnimationFrame(() => {
    card.classList.remove('is-fresh');
  });
}

function renderEntries(entries) {
  if (!el.entries) return;
  el.entries.textContent = '';

  entries.forEach((entry) => {
    const card = createGuestbookEntryCard(entry);
    card.classList.add('is-revealed');
    el.entries.appendChild(card);
  });
}

function handleGuestbookSubmit(e) {
  e.preventDefault();
  const result = validateGuestbookForm();
  if (!result.valid) return;

  const entry = {
    name: result.name,
    message: result.message,
    time: new Date().toLocaleTimeString(),
  };

  const entries = readGuestbookEntries();
  entries.unshift(entry);
  writeGuestbookEntries(entries);

  const card = createGuestbookEntryCard(entry);
  addEntryWithAnimation(card);

  if (el.guestName) el.guestName.value = '';
  if (el.guestMessage) el.guestMessage.value = '';
  updateCounter();
}

function setupScrollReveal() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    document.querySelectorAll('.js-reveal').forEach((node) => node.classList.add('is-revealed'));
    return;
  }

  const items = Array.from(document.querySelectorAll('.js-reveal'));
  if (!('IntersectionObserver' in window) || items.length === 0) {
    items.forEach((node) => node.classList.add('is-revealed'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry, index) => {
        if (!entry.isIntersecting) return;
        const target = entry.target;
        target.style.transitionDelay = `${index * 0.08}s`;
        target.classList.add('is-revealed');
        obs.unobserve(target);
      });
    },
    { threshold: 0.14 }
  );

  items.forEach((node) => observer.observe(node));
}

function setupProgressBar() {
  let ticking = false;

  function update() {
    ticking = false;

    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    const doc = document.documentElement;
    const scrollHeight = doc.scrollHeight - window.innerHeight;

    const pct = scrollHeight <= 0 ? 0 : clamp((scrollTop / scrollHeight) * 100, 0, 100);
    if (el.progressBar) el.progressBar.style.width = `${pct}%`;
    if (el.progressRoot) el.progressRoot.setAttribute('aria-valuenow', String(Math.round(pct)));
  }

  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    },
    { passive: true }
  );

  update();
}

function setupMenuInteractions() {
  el.tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const next = tab.dataset.category;
      if (!next) return;
      setCurrentCategory(next);
    });
  });

  el.menuItems.forEach((card) => {
    const fav = card.querySelector('.js-fav');
    const add = card.querySelector('.js-add');

    if (fav) {
      fav.addEventListener('click', () => toggleFavourite(card, fav));
    }

    if (add) {
      add.addEventListener('click', () => addToOrder(card));
    }
  });

  setCurrentCategory(currentCategory);
}

function setupDrawer() {
  if (el.cartBtn) {
    el.cartBtn.addEventListener('click', () => toggleDrawer());
  }
  if (el.drawerClose) {
    el.drawerClose.addEventListener('click', () => toggleDrawer(false));
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!el.drawer) return;
    if (!el.drawer.classList.contains('is-open')) return;
    toggleDrawer(false);
  });

  syncEmptyState();
  setTotal(0);
}

function setupMoodButtons() {
  el.moodBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyMood(btn.dataset.mood);
    });
  });
}

function setupGuestbook() {
  updateCounter();

  if (el.guestMessage) {
    el.guestMessage.addEventListener('input', updateCounter);
  }

  if (el.guestbookForm) {
    el.guestbookForm.addEventListener('submit', handleGuestbookSubmit);
  }

  const saved = readGuestbookEntries();
  renderEntries(saved);
}

function setupEnterButton() {
  if (!el.enterBtn) return;
  el.enterBtn.addEventListener('click', () => {
    setEnteredState();
    scrollToMenu();
  });
}

/* Init */
restoreMood();
setupEnterButton();
setupMenuInteractions();
setupDrawer();
setupMoodButtons();
setupGuestbook();
setupScrollReveal();
setupProgressBar();
