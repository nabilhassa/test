import { getProduct, isQuickAdd } from '../../data/menu';
import { orderSettings } from '../../data/site';
import { euro } from '../../lib/money';
import { describe, unitPrice } from '../../lib/pricing';
import { cart, configurator, mode, removeLine, setQty, totals } from '../../lib/store';
import { Icon, Stepper } from './ui';

/** The list of cart items (used in the drawer and at the checkout) */
export function CartLines({ compact = false }: { compact?: boolean }) {
  return (
    <ul class={`lines ${compact ? 'compact' : ''}`}>
      {cart.value.map((l) => {
        const p = getProduct(l.productId);
        if (!p) return null;
        const details = describe(p, l.cfg);
        const editable = !isQuickAdd(p);
        return (
          <li key={l.uid} class="line">
            <div class="line-main">
              <div class="line-name">
                <b>{p.name}</b>
                {details.length > 0 && (
                  <ul class="line-details">
                    {details.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                )}
              </div>
              <span class="line-price">{euro(unitPrice(p, l.cfg) * l.qty)}</span>
            </div>
            <div class="line-actions">
              <Stepper value={l.qty} min={0} size="sm" label={`Anzahl ${p.name}`} onChange={(v) => setQty(l.uid, v)} />
              <div class="line-links">
                {editable && (
                  <button type="button" class="link-btn" onClick={() => (configurator.value = { productId: p.id, editUid: l.uid })}>
                    <Icon n="edit" size={16} /> Bearbeiten
                  </button>
                )}
                <button type="button" class="link-btn" onClick={() => removeLine(l.uid)} aria-label={`${p.name} entfernen`}>
                  <Icon n="trash" size={16} /> Entfernen
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Subtotal, discount, delivery fee and total */
export function TotalsBox() {
  const t = totals.value;
  const pickup = mode.value === 'pickup';
  const missing = !pickup && orderSettings.minOrderDelivery > 0 ? orderSettings.minOrderDelivery - t.subtotal : 0;
  return (
    <div class="totals">
      <div class="row">
        <span>Zwischensumme</span>
        <span>{euro(t.subtotal)}</span>
      </div>
      {pickup && t.discount > 0 && (
        <div class="row discount">
          <span>Abholer-Rabatt −{orderSettings.pickupDiscountPercent}%</span>
          <span>−{euro(t.discount)}</span>
        </div>
      )}
      {!pickup && t.deliveryFee > 0 && (
        <div class="row">
          <span>Liefergebühr</span>
          <span>{euro(t.deliveryFee)}</span>
        </div>
      )}
      <div class="row total">
        <span>Gesamt</span>
        <span>{euro(t.total)}</span>
      </div>
      <p class="fine">inkl. MwSt.</p>
      {missing > 0 && <p class="warn">Noch {euro(missing)} bis zum Mindestbestellwert für Lieferung.</p>}
      {!pickup && t.subtotal > 0 && (
        <button type="button" class="tip" onClick={() => (mode.value = 'pickup')}>
          <Icon n="bag" size={16} /> Selbst abholen und {euro(Math.round((t.subtotal * orderSettings.pickupDiscountPercent) / 100))} sparen
        </button>
      )}
    </div>
  );
}
