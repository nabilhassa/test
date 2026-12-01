import { useEffect } from 'preact/hooks';
import { euro } from '../../lib/money';
import { drawerOpen, initStore, ready, totals } from '../../lib/store';
import { Icon } from './ui';

export default function CartButton() {
  useEffect(() => initStore(), []);
  const t = totals.value;
  const count = ready.value ? t.count : 0;
  return (
    <button
      type="button"
      class="cart-btn"
      onClick={() => (drawerOpen.value = true)}
      aria-label={`Warenkorb öffnen, ${count} ${count === 1 ? 'Artikel' : 'Artikel'}`}
    >
      <Icon n="bag" size={22} />
      <span class="cart-btn-sum">{count > 0 ? euro(t.total) : 'Warenkorb'}</span>
      {count > 0 && <span class="badge">{count}</span>}
    </button>
  );
}
