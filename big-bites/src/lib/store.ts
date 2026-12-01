// Shared order state for all interactive parts of the site (cart, configurator, checkout).
import { computed, effect, signal } from '@preact/signals';
import { getProduct } from '../data/menu';
import type { Mode } from './hours';
import { calcTotals, sameConfig, type CartLine, type LineConfig } from './pricing';

export const cart = signal<CartLine[]>([]);
export const mode = signal<Mode>('delivery');
export const configurator = signal<{ productId: string; editUid?: string } | null>(null);
export const drawerOpen = signal(false);
export const toast = signal<{ id: number; text: string } | null>(null);
export const ready = signal(false);

export const totals = computed(() => calcTotals(cart.value, mode.value));

const CART_KEY = 'bigbites-cart-v1';
const MODE_KEY = 'bigbites-mode';

const read = (key: string) => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage blocked – the cart still works for this visit */
  }
};

/** Load the saved cart once in the browser. Safe to call from every island. */
export function initStore() {
  if (ready.value || typeof window === 'undefined') return;
  try {
    const saved = JSON.parse(read(CART_KEY) ?? '[]') as CartLine[];
    if (Array.isArray(saved)) cart.value = saved.filter((l) => l && getProduct(l.productId) && l.qty > 0);
  } catch {
    /* ignore broken data */
  }
  const savedMode = read(MODE_KEY);
  if (savedMode === 'pickup' || savedMode === 'delivery') mode.value = savedMode;

  // ?modus=abholung / ?modus=lieferung from the start page buttons
  const param = new URLSearchParams(window.location.search).get('modus');
  if (param === 'abholung') mode.value = 'pickup';
  if (param === 'lieferung') mode.value = 'delivery';

  ready.value = true;
  effect(() => write(CART_KEY, JSON.stringify(cart.value)));
  effect(() => write(MODE_KEY, mode.value));
}

const uid = () => Math.random().toString(36).slice(2, 10);

let toastTimer: ReturnType<typeof setTimeout> | undefined;
export function showToast(text: string) {
  toast.value = { id: Date.now(), text };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.value = null), 2600);
}

export function addToCart(productId: string, cfg: LineConfig, qty = 1) {
  const p = getProduct(productId);
  if (!p) return;
  const existing = cart.value.find((l) => l.productId === productId && sameConfig(l.cfg, cfg));
  if (existing) {
    cart.value = cart.value.map((l) => (l === existing ? { ...l, qty: l.qty + qty } : l));
  } else {
    cart.value = [...cart.value, { uid: uid(), productId, cfg, qty }];
  }
  showToast(`${qty > 1 ? `${qty} × ` : ''}${p.name} im Warenkorb`);
}

export function updateLine(lineUid: string, cfg: LineConfig, qty: number) {
  cart.value = cart.value.map((l) => (l.uid === lineUid ? { ...l, cfg, qty } : l));
  showToast('Änderungen gespeichert');
}

export function setQty(lineUid: string, qty: number) {
  cart.value = qty <= 0 ? cart.value.filter((l) => l.uid !== lineUid) : cart.value.map((l) => (l.uid === lineUid ? { ...l, qty } : l));
}

export function removeLine(lineUid: string) {
  cart.value = cart.value.filter((l) => l.uid !== lineUid);
}

export function clearCart() {
  cart.value = [];
}
