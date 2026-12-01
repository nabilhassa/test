// Mounted once per page: product configurator, cart drawer, toast and the
// mobile cart bar. Any element with data-product="<id>" opens a product,
// any element with data-open-cart opens the cart.

import { useEffect, useRef } from 'preact/hooks';
import { getProduct, isQuickAdd } from '../../data/menu';
import { euro } from '../../lib/money';
import { defaultConfig } from '../../lib/pricing';
import { addToCart, cart, configurator, drawerOpen, initStore, toast, totals } from '../../lib/store';
import { CartLines, TotalsBox } from './CartLines';
import Configurator from './Configurator';
import { Icon, ModeSwitch } from './ui';

export default function OrderOverlay({ checkout = false }: { checkout?: boolean }) {
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    initStore();

    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-product],[data-open-cart]');
      if (!el) return;
      e.preventDefault();
      lastFocus.current = el;
      if (el.hasAttribute('data-open-cart')) {
        drawerOpen.value = true;
        return;
      }
      const p = getProduct(el.dataset.product ?? '');
      if (!p) return;
      if (isQuickAdd(p)) addToCart(p.id, defaultConfig(p));
      else configurator.value = { productId: p.id };
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (configurator.value) configurator.value = null;
      else if (drawerOpen.value) drawerOpen.value = false;
    };

    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);

    // Deep link: /speisekarte#p-double-smash opens that product
    const hash = window.location.hash;
    if (hash.startsWith('#p-')) {
      const p = getProduct(hash.slice(3));
      if (p && !isQuickAdd(p)) configurator.value = { productId: p.id };
    }

    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const cfgOpen = configurator.value;
  const dOpen = drawerOpen.value;

  // Lock page scroll while a panel is open; give focus back when it closes
  useEffect(() => {
    document.body.classList.toggle('lock', !!cfgOpen || dOpen);
    if (!cfgOpen && !dOpen && lastFocus.current) {
      lastFocus.current.focus({ preventScroll: true });
      lastFocus.current = null;
    }
  }, [cfgOpen, dOpen]);

  const t = totals.value;
  const empty = cart.value.length === 0;

  return (
    <>
      {dOpen && (
        <div class="layer" onClick={(e) => e.target === e.currentTarget && (drawerOpen.value = false)}>
          <div class="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
            <header class="drawer-top">
              <h2 id="drawer-title" class="display">
                Dein <span class="o">Warenkorb</span>
              </h2>
              <button type="button" class="icon-btn" onClick={() => (drawerOpen.value = false)} aria-label="Warenkorb schließen" autoFocus>
                <Icon n="close" />
              </button>
            </header>
            <div class="drawer-mode">
              <ModeSwitch />
            </div>
            <div class="drawer-body">
              {empty ? (
                <div class="empty">
                  <Icon n="bag" size={44} stroke={1.4} />
                  <p>
                    <b>Dein Warenkorb ist noch leer.</b>
                    <br />
                    Such dir was Leckeres aus!
                  </p>
                  {checkout ? null : (
                    <a class="btn sm" href="/speisekarte" onClick={() => (drawerOpen.value = false)}>
                      Zur Speisekarte
                    </a>
                  )}
                </div>
              ) : (
                <CartLines />
              )}
            </div>
            {!empty && (
              <footer class="drawer-foot">
                <TotalsBox />
                {checkout ? (
                  <button type="button" class="btn block" onClick={() => (drawerOpen.value = false)}>
                    Weiter zur Kasse
                  </button>
                ) : (
                  <a class="btn block" href="/kasse">
                    Zur Kasse · {euro(t.total)}
                  </a>
                )}
              </footer>
            )}
          </div>
        </div>
      )}

      {cfgOpen && (
        <div class="layer center" onClick={(e) => e.target === e.currentTarget && (configurator.value = null)}>
          <Configurator
            key={`${cfgOpen.productId}-${cfgOpen.editUid ?? ''}`}
            productId={cfgOpen.productId}
            editUid={cfgOpen.editUid}
            onClose={() => (configurator.value = null)}
          />
        </div>
      )}

      {!checkout && !empty && !dOpen && !cfgOpen && (
        <button type="button" class="cart-bar" onClick={() => (drawerOpen.value = true)}>
          <span class="cart-bar-count">{t.count}</span>
          <span>Warenkorb ansehen</span>
          <span class="cart-bar-sum">{euro(t.total)}</span>
        </button>
      )}

      {toast.value && !dOpen && (
        <div class="toast" role="status" key={toast.value.id}>
          <span class="ic">
            <Icon n="check" size={14} stroke={3} />
          </span>
          {toast.value.text}
        </div>
      )}
    </>
  );
}
