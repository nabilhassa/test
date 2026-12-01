// Price calculation and order descriptions.
// Pure functions: the same code can later run on the server, so the
// server can re-check every price before payment.

import { getGroups, getProduct, type OptionGroup, type Product } from '../data/menu';
import { orderSettings } from '../data/site';
import type { Mode } from './hours';

export interface LineConfig {
  size?: string;
  /** Selected choice ids per option group */
  sel: Record<string, string[]>;
  /** Removed ingredients */
  removed: string[];
  note?: string;
}

export interface CartLine {
  uid: string;
  productId: string;
  cfg: LineConfig;
  qty: number;
}

export function defaultConfig(p: Product): LineConfig {
  const sel: Record<string, string[]> = {};
  for (const g of getGroups(p)) if (g.defaultChoice) sel[g.id] = [g.defaultChoice];
  return { size: p.sizes?.[0]?.id, sel, removed: [], note: '' };
}

export function visibleGroups(p: Product, cfg: LineConfig): OptionGroup[] {
  return getGroups(p).filter((g) => !g.showIf || (cfg.sel[g.showIf.group] ?? []).includes(g.showIf.choice));
}

export function basePrice(p: Product, cfg: LineConfig): number {
  if (!p.sizes) return p.price;
  return p.sizes.find((s) => s.id === cfg.size)?.price ?? p.price;
}

export function unitPrice(p: Product, cfg: LineConfig): number {
  let total = basePrice(p, cfg);
  for (const g of visibleGroups(p, cfg)) {
    for (const id of cfg.sel[g.id] ?? []) total += g.choices.find((c) => c.id === id)?.price ?? 0;
  }
  return total;
}

/** Returns an error message per group id (empty object = valid) */
export function validate(p: Product, cfg: LineConfig): Record<string, string> {
  const errors: Record<string, string> = {};
  if (p.sizes && !p.sizes.some((s) => s.id === cfg.size)) errors.size = 'Bitte wähle eine Größe.';
  for (const g of visibleGroups(p, cfg)) {
    const picked = (cfg.sel[g.id] ?? []).filter((id) => g.choices.some((c) => c.id === id));
    if (g.type === 'single' && g.required && picked.length !== 1) errors[g.id] = 'Bitte wähle eine Option.';
    if (g.max && picked.length > g.max) errors[g.id] = `Maximal ${g.max} auswählen.`;
  }
  return errors;
}

const labels = (g: OptionGroup, ids: string[]) =>
  ids.map((id) => g.choices.find((c) => c.id === id)?.label).filter(Boolean) as string[];

/** Human-readable summary of a configured item, e.g. for the cart and the kitchen ticket */
export function describe(p: Product, cfg: LineConfig): string[] {
  const out: string[] = [];
  const groups = visibleGroups(p, cfg);

  if (p.sizes) {
    const s = p.sizes.find((x) => x.id === cfg.size);
    if (s) out.push(s.label);
  }

  for (const g of groups.filter((x) => x.kind === 'choice')) {
    const l = labels(g, cfg.sel[g.id] ?? []);
    if (l.length) out.push(`${g.title}: ${l.join(', ')}`);
  }

  if (cfg.removed.length) out.push(`Ohne: ${cfg.removed.join(', ')}`);

  const extras: string[] = [];
  for (const g of groups.filter((x) => x.kind === 'extra')) {
    const l = labels(g, cfg.sel[g.id] ?? []);
    if (!l.length) continue;
    if (g.id === 'extra-protein' || g.id === 'extra-toppings' || g.id === 'wrap-extra-protein') extras.push(...l);
    else if (g.id === 'wrap-premium') extras.push(...l.map((x) => `+ ${x}`));
    else extras.push(`${g.title} (${l.join(', ')})`);
  }
  if (extras.length) out.push(`Extras: ${extras.join(', ')}`);

  if ((cfg.sel.menu ?? [])[0] === 'ja') {
    const side = labels(groups.find((g) => g.id === 'menu-side')!, cfg.sel['menu-side'] ?? [])[0];
    const drink = labels(groups.find((g) => g.id === 'menu-drink')!, cfg.sel['menu-drink'] ?? [])[0];
    out.push(`Menü: ${[side, drink].filter(Boolean).join(' + ')}`);
  }

  if (cfg.note?.trim()) out.push(`Notiz: „${cfg.note.trim()}“`);
  return out;
}

export interface Totals {
  count: number;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
}

export function calcTotals(lines: CartLine[], mode: Mode): Totals {
  let subtotal = 0;
  let count = 0;
  for (const l of lines) {
    const p = getProduct(l.productId);
    if (!p) continue;
    subtotal += unitPrice(p, l.cfg) * l.qty;
    count += l.qty;
  }
  const discount = mode === 'pickup' ? Math.round((subtotal * orderSettings.pickupDiscountPercent) / 100) : 0;
  const deliveryFee = mode === 'delivery' && count > 0 ? orderSettings.deliveryFee : 0;
  return { count, subtotal, discount, deliveryFee, total: subtotal - discount + deliveryFee };
}

/** Same product + same choices → can be merged into one cart line */
export function sameConfig(a: LineConfig, b: LineConfig): boolean {
  const norm = (c: LineConfig) =>
    JSON.stringify({
      size: c.size ?? null,
      sel: Object.keys(c.sel)
        .sort()
        .filter((k) => (c.sel[k] ?? []).length)
        .map((k) => [k, [...c.sel[k]].sort()]),
      removed: [...c.removed].sort(),
      note: (c.note ?? '').trim(),
    });
  return norm(a) === norm(b);
}
