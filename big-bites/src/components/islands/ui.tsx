import { icon } from '../../lib/icons';
import { mode } from '../../lib/store';
import { orderSettings } from '../../data/site';

export function Icon({ n, size = 20, stroke = 1.8, class: cls = '' }: { n: string; size?: number; stroke?: number; class?: string }) {
  return <span class={`i ${cls}`} dangerouslySetInnerHTML={{ __html: icon(n, size, stroke) }} />;
}

export function Codes({ allergens, additives }: { allergens?: string; additives?: string }) {
  if (!allergens && !additives) return null;
  return (
    <span class="codes" title="Allergene / Zusatzstoffe">
      {allergens ? `(${allergens})` : ''}
      {allergens && additives ? ' ' : ''}
      {additives ? `(${additives})` : ''}
    </span>
  );
}

export function Stepper({
  value,
  onChange,
  min = 1,
  label,
  size = 'md',
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  label: string;
  size?: 'sm' | 'md';
}) {
  return (
    <div class={`stepper ${size}`} role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))} aria-label="Weniger" disabled={value <= min && min > 0}>
        <Icon n={value <= 1 && min === 0 ? 'trash' : 'minus'} size={size === 'sm' ? 16 : 18} />
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(Math.min(99, value + 1))} aria-label="Mehr">
        <Icon n="plus" size={size === 'sm' ? 16 : 18} />
      </button>
    </div>
  );
}

export function ModeSwitch() {
  const m = mode.value;
  return (
    <div class="mode-switch" role="group" aria-label="Lieferung oder Abholung">
      <button type="button" aria-pressed={m === 'delivery'} onClick={() => (mode.value = 'delivery')}>
        <Icon n="truck" size={18} /> Lieferung
      </button>
      <button type="button" aria-pressed={m === 'pickup'} onClick={() => (mode.value = 'pickup')}>
        <Icon n="bag" size={18} /> Abholung <span class="tag">−{orderSettings.pickupDiscountPercent}%</span>
      </button>
    </div>
  );
}
