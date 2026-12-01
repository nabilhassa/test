// Turns the cart into one structured order.
// This is the format that will later be sent to the payment provider and the Kasse.

import { getProduct } from '../data/menu';
import type { Mode } from './hours';
import { basePrice, calcTotals, describe, unitPrice, visibleGroups, type CartLine } from './pricing';

export interface Customer {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  street?: string;
  zip?: string;
  city?: string;
  addressNote?: string;
}

export type PaymentMethod = 'paypal' | 'card' | 'wallet' | 'cash';

export interface OrderInput {
  mode: Mode;
  /** "asap" or "YYYY-MM-DDTHH:MM" */
  time: string;
  customer: Customer;
  payment: PaymentMethod;
  note?: string;
}

export function buildOrder(lines: CartLine[], input: OrderInput) {
  const items = lines.flatMap((l) => {
    const p = getProduct(l.productId);
    if (!p) return [];
    const modifiers = visibleGroups(p, l.cfg).flatMap((g) =>
      (l.cfg.sel[g.id] ?? [])
        .map((id) => g.choices.find((c) => c.id === id))
        .filter((c) => c && !(g.id === 'menu' && c.id === 'nein'))
        .map((c) => ({ group: g.id, groupName: g.title, id: c!.id, name: c!.label, price: c!.price ?? 0 })),
    );
    return [
      {
        productId: p.id,
        name: p.name,
        size: p.sizes?.find((s) => s.id === l.cfg.size)?.label,
        quantity: l.qty,
        basePrice: basePrice(p, l.cfg),
        unitPrice: unitPrice(p, l.cfg),
        lineTotal: unitPrice(p, l.cfg) * l.qty,
        modifiers,
        removed: l.cfg.removed,
        note: l.cfg.note?.trim() || undefined,
        summary: describe(p, l.cfg),
      },
    ];
  });

  const totals = calcTotals(lines, input.mode);
  return {
    number: `BB-${Math.floor(1000 + Math.random() * 9000)}`,
    createdAt: new Date().toISOString(),
    type: input.mode,
    time: input.time,
    customer: input.customer,
    payment: input.payment,
    note: input.note?.trim() || undefined,
    items,
    totals,
    currency: 'EUR',
  };
}

export type Order = ReturnType<typeof buildOrder>;
