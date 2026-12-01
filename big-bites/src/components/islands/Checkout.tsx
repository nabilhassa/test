import { useEffect, useMemo, useState } from 'preact/hooks';
import { orderSettings, site } from '../../data/site';
import { orderTimes, type Slot } from '../../lib/hours';
import { euro } from '../../lib/money';
import { buildOrder, type Customer, type Order, type PaymentMethod } from '../../lib/order';
import { cart, clearCart, initStore, mode, ready, totals } from '../../lib/store';
import { CartLines, TotalsBox } from './CartLines';
import { Icon } from './ui';

const PAYMENTS: { id: PaymentMethod; label: string; info: string; icon: string }[] = [
  { id: 'paypal', label: 'PayPal', info: 'Schnell und sicher online bezahlen', icon: 'wallet' },
  { id: 'card', label: 'Kredit- / Debitkarte', info: 'Visa, Mastercard, Maestro', icon: 'card' },
  { id: 'wallet', label: 'Apple Pay / Google Pay', info: 'Mit dem Handy bezahlen', icon: 'phone' },
  { id: 'cash', label: 'Barzahlung', info: 'Bei Abholung bzw. an der Tür', icon: 'cash' },
];

type Errors = Partial<Record<keyof Customer | 'payment' | 'time' | 'min', string>>;

const emptyCustomer: Customer = {
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
  street: '',
  zip: '',
  city: site.address.city,
  addressNote: '',
};

export default function Checkout() {
  useEffect(() => initStore(), []);

  const [customer, setCustomer] = useState<Customer>(emptyCustomer);
  const [payment, setPayment] = useState<PaymentMethod | ''>('');
  const [time, setTime] = useState('asap');
  const [timePicked, setTimePicked] = useState(false);
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState<Order | null>(null);
  const [tick, setTick] = useState(0);

  const m = mode.value;
  const pickup = m === 'pickup';
  const times = useMemo(() => orderTimes(m), [m, tick]);

  // refresh the time options every minute
  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 60_000);
    return () => clearInterval(t);
  }, []);

  // Default to the earliest possible time; keep a time the visitor picked as long as it is still possible
  useEffect(() => {
    const earliest = times.asap ? 'asap' : times.slots[0]?.value ?? '';
    const stillValid = time === 'asap' ? times.asap : times.slots.some((s) => s.value === time);
    if (!timePicked || !stillValid) setTime(earliest);
  }, [times]);

  const pickTime = (value: string) => {
    setTimePicked(true);
    setTime(value);
  };

  const set = (k: keyof Customer) => (e: Event) => setCustomer({ ...customer, [k]: (e.target as HTMLInputElement).value });

  const validateForm = (): Errors => {
    const e: Errors = {};
    const c = customer;
    if (!c.firstName.trim()) e.firstName = 'Bitte gib deinen Vornamen ein.';
    if (!c.lastName.trim()) e.lastName = 'Bitte gib deinen Nachnamen ein.';
    if (c.phone.replace(/[^\d]/g, '').length < 6) e.phone = 'Bitte gib eine gültige Telefonnummer ein.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email.trim())) e.email = 'Bitte gib eine gültige E-Mail-Adresse ein.';
    if (!pickup) {
      if (!c.street?.trim()) e.street = 'Bitte gib Straße und Hausnummer ein.';
      if (!/^\d{5}$/.test(c.zip?.trim() ?? '')) e.zip = 'Bitte gib eine 5-stellige PLZ ein.';
      if (!c.city?.trim()) e.city = 'Bitte gib deinen Ort ein.';
      if (orderSettings.minOrderDelivery > 0 && totals.value.subtotal < orderSettings.minOrderDelivery)
        e.min = `Der Mindestbestellwert für Lieferung ist ${euro(orderSettings.minOrderDelivery)}.`;
    }
    if (!time) e.time = 'Bitte wähle eine Zeit.';
    if (!payment) e.payment = 'Bitte wähle eine Zahlungsart.';
    return e;
  };

  const submit = (ev: Event) => {
    ev.preventDefault();
    const e = validateForm();
    setErrors(e);
    if (Object.keys(e).length) {
      requestAnimationFrame(() =>
        document.querySelector('.checkout [aria-invalid="true"], .checkout .f-err')?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
      );
      return;
    }
    const c: Customer = pickup ? { ...customer, street: undefined, zip: undefined, city: undefined, addressNote: undefined } : customer;
    const order = buildOrder(cart.value, { mode: m, time, customer: c, payment: payment as PaymentMethod, note });

    if (orderSettings.demoMode) {
      // Preview mode: nothing is sent or charged yet.
      console.info('[Big Bites] Bestellung (Vorschau, nicht gesendet):', order);
    } else {
      // TODO: send the order to the server → payment provider → Kasse.
    }
    setDone(order);
    clearCart();
    window.scrollTo({ top: 0 });
  };

  if (done) return <Confirmation order={done} />;

  if (!ready.value) return <div class="checkout-loading" aria-busy="true" />;

  if (cart.value.length === 0) {
    return (
      <div class="checkout-empty card">
        <Icon n="bag" size={48} stroke={1.4} />
        <h2 class="display">
          Dein Warenkorb ist <span class="o">leer</span>
        </h2>
        <p>Stell dir auf der Speisekarte dein Essen zusammen – danach geht's hier weiter.</p>
        <a class="btn" href="/speisekarte">
          Zur Speisekarte
        </a>
      </div>
    );
  }

  const field = (k: keyof Customer, label: string, props: Record<string, unknown> = {}) => (
    <div class={`f ${errors[k] ? 'bad' : ''}`}>
      <label for={`f-${k}`}>{label}</label>
      <input
        id={`f-${k}`}
        class="field"
        value={customer[k] ?? ''}
        onInput={set(k)}
        aria-invalid={!!errors[k]}
        aria-describedby={errors[k] ? `e-${k}` : undefined}
        {...props}
      />
      {errors[k] && (
        <p class="f-err" id={`e-${k}`}>
          {errors[k]}
        </p>
      )}
    </div>
  );

  const groupedSlots = times.slots.reduce<Record<string, Slot[]>>((acc, s) => {
    (acc[s.day] ||= []).push(s);
    return acc;
  }, {});

  return (
    <form class="checkout" onSubmit={submit} noValidate>
      <div class="co-main">
        <section class="co-step card">
          <h2 class="co-h">
            <span class="num">1</span> Wie möchtest du dein Essen?
          </h2>
          <div class="co-modes" role="radiogroup" aria-label="Lieferung oder Abholung">
            <button type="button" role="radio" aria-checked={!pickup} class={`co-mode ${!pickup ? 'on' : ''}`} onClick={() => (mode.value = 'delivery')}>
              <Icon n="truck" size={30} stroke={1.6} />
              <span class="display">
                Zum <span class="o">Liefern</span>
              </span>
              <small>Wir bringen's dir</small>
            </button>
            <button type="button" role="radio" aria-checked={pickup} class={`co-mode ${pickup ? 'on' : ''}`} onClick={() => (mode.value = 'pickup')}>
              <span class="co-badge">−{orderSettings.pickupDiscountPercent}%</span>
              <Icon n="bag" size={30} stroke={1.6} />
              <span class="display">
                Zum <span class="o">Abholen</span>
              </span>
              <small>
                {site.address.street} ({site.address.note})
              </small>
            </button>
          </div>
        </section>

        <section class="co-step card">
          <h2 class="co-h">
            <span class="num">2</span> Wann?
          </h2>
          <div class="co-times">
            {times.asap && (
              <button type="button" class={`opt single ${time === 'asap' ? 'on' : ''}`} role="radio" aria-checked={time === 'asap'} onClick={() => pickTime('asap')}>
                <span class="mark" aria-hidden="true">{time === 'asap' && <Icon n="check" size={14} stroke={3} />}</span>
                <span class="txt">
                  <span class="lbl">So schnell wie möglich</span>
                  <span class="info">{times.asapLabel}</span>
                </span>
              </button>
            )}
            {times.slots.length > 0 && (
              <div class={`opt single slot ${time !== 'asap' ? 'on' : ''}`}>
                <span class="mark" aria-hidden="true">{time !== 'asap' && <Icon n="check" size={14} stroke={3} />}</span>
                <span class="txt">
                  <label class="lbl" for="f-time">
                    {times.asap ? 'Vorbestellen für später' : 'Vorbestellen'}
                  </label>
                  <select
                    id="f-time"
                    class="field"
                    value={time === 'asap' ? '' : time}
                    onChange={(e) => pickTime((e.target as HTMLSelectElement).value || (times.asap ? 'asap' : ''))}
                  >
                    {times.asap && <option value="">Zeit wählen …</option>}
                    {Object.entries(groupedSlots).map(([day, slots]) => (
                      <optgroup key={day} label={day}>
                        {slots.map((s) => (
                          <option key={s.value} value={s.value}>
                            {day}, {s.time} Uhr
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </span>
              </div>
            )}
            {!times.asap && (
              <p class="co-note">
                <Icon n="clock" size={18} /> Wir haben gerade geschlossen ({site.hours.label}, {site.hours.open} – {site.hours.close} Uhr). Du kannst
                schon jetzt vorbestellen.
              </p>
            )}
            {errors.time && <p class="f-err">{errors.time}</p>}
          </div>
        </section>

        <section class="co-step card">
          <h2 class="co-h">
            <span class="num">3</span> Deine Daten
          </h2>
          <div class="co-grid">
            {field('firstName', 'Vorname', { autocomplete: 'given-name' })}
            {field('lastName', 'Nachname', { autocomplete: 'family-name' })}
            {field('phone', 'Telefon (für Rückfragen)', { type: 'tel', autocomplete: 'tel', inputMode: 'tel' })}
            {field('email', 'E-Mail (für die Bestätigung)', { type: 'email', autocomplete: 'email', inputMode: 'email' })}
            {!pickup && (
              <>
                <div class="span-2">{field('street', 'Straße und Hausnummer', { autocomplete: 'street-address' })}</div>
                {field('zip', 'PLZ', { autocomplete: 'postal-code', inputMode: 'numeric', maxLength: 5 })}
                {field('city', 'Ort', { autocomplete: 'address-level2' })}
                <div class="span-2">{field('addressNote', 'Hinweis für den Fahrer (optional)', { placeholder: 'z. B. Etage, Klingel, Hinterhaus …' })}</div>
              </>
            )}
            <div class="f span-2">
              <label for="f-note">Anmerkung zur Bestellung (optional)</label>
              <textarea id="f-note" class="field" rows={2} maxLength={300} value={note} onInput={(e) => setNote((e.target as HTMLTextAreaElement).value)} />
            </div>
          </div>
        </section>

        <section class="co-step card">
          <h2 class="co-h">
            <span class="num">4</span> Bezahlung
          </h2>
          <div class="co-pay" role="radiogroup" aria-label="Zahlungsart">
            {PAYMENTS.map((pm) => (
              <button
                type="button"
                key={pm.id}
                role="radio"
                aria-checked={payment === pm.id}
                class={`opt single ${payment === pm.id ? 'on' : ''}`}
                onClick={() => setPayment(pm.id)}
              >
                <span class="mark" aria-hidden="true">{payment === pm.id && <Icon n="check" size={14} stroke={3} />}</span>
                <Icon n={pm.icon} size={22} class="pm-ic" />
                <span class="txt">
                  <span class="lbl">{pm.label}</span>
                  <span class="info">{pm.id === 'cash' ? (pickup ? 'Bei Abholung im Laden' : 'Bar an der Tür') : pm.info}</span>
                </span>
              </button>
            ))}
          </div>
          {errors.payment && <p class="f-err">{errors.payment}</p>}
          {orderSettings.demoMode && (
            <p class="co-note demo">
              <Icon n="info" size={18} /> Vorschau: Online-Bezahlung und Kassen-Anbindung werden im nächsten Schritt eingerichtet. Es wird noch nichts
              gesendet oder abgebucht.
            </p>
          )}
        </section>
      </div>

      <aside class="co-side">
        <div class="card co-summary">
          <h2 class="display">
            Deine <span class="o">Bestellung</span>
          </h2>
          <CartLines compact />
          <TotalsBox />
          {errors.min && <p class="f-err">{errors.min}</p>}
          <button type="submit" class="btn block">
            Zahlungspflichtig bestellen · {euro(totals.value.total)}
          </button>
          <p class="fine legal">
            Mit deiner Bestellung akzeptierst du unsere <a href="/agb">AGB</a>. Infos zum Datenschutz findest du in der{' '}
            <a href="/datenschutz">Datenschutzerklärung</a>.
          </p>
        </div>
      </aside>
    </form>
  );
}

function Confirmation({ order }: { order: Order }) {
  const pickup = order.type === 'pickup';
  const when =
    order.time === 'asap'
      ? 'so schnell wie möglich'
      : new Date(`${order.time}:00`).toLocaleDateString('de-DE', { weekday: 'long', day: '2-digit', month: '2-digit' }) +
        `, ${order.time.slice(11)} Uhr`;
  return (
    <div class="confirm card">
      <span class="confirm-ic">
        <Icon n="check" size={36} stroke={2.6} />
      </span>
      <p class="eyebrow">Bestellung {order.number}</p>
      <h2 class="display">
        Danke, <span class="o">{order.customer.firstName}!</span>
      </h2>
      <p class="lead">
        {pickup ? (
          <>
            Deine Bestellung wird zum Abholen vorbereitet – {when}. Du findest uns in {site.address.street} ({site.address.note}), {site.address.zip}{' '}
            {site.address.city}.
          </>
        ) : (
          <>
            Deine Bestellung wird geliefert – {when} – an {order.customer.street}, {order.customer.zip} {order.customer.city}.
          </>
        )}
      </p>
      <ul class="confirm-items">
        {order.items.map((it, i) => (
          <li key={i}>
            <span>
              <b>
                {it.quantity} × {it.name}
              </b>
              {it.summary.length > 0 && <small>{it.summary.join(' · ')}</small>}
            </span>
            <span>{euro(it.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <div class="totals">
        {order.totals.discount > 0 && (
          <div class="row discount">
            <span>Abholer-Rabatt</span>
            <span>−{euro(order.totals.discount)}</span>
          </div>
        )}
        <div class="row total">
          <span>Gesamt</span>
          <span>{euro(order.totals.total)}</span>
        </div>
      </div>
      {orderSettings.demoMode && (
        <p class="co-note demo">
          <Icon n="info" size={18} /> Vorschau-Modus: Diese Bestellung wurde nicht gesendet und nichts wurde abgebucht.
        </p>
      )}
      <p>
        Fragen? Ruf uns an:{' '}
        <a href={site.phoneHref} class="o">
          {site.phone}
        </a>
      </p>
      <a class="btn" href="/">
        Zur Startseite
      </a>
    </div>
  );
}
