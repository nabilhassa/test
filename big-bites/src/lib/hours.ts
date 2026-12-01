import { site, orderSettings } from '../data/site';

export type Mode = 'delivery' | 'pickup';

interface BerlinNow {
  y: number;
  m: number;
  d: number;
  weekday: number; // 0 = Sunday
  minutes: number; // minutes since midnight
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Current date/time in the restaurant's time zone (independent of the visitor's device). */
export function berlinNow(date = new Date()): BerlinNow {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: site.timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return {
    y: Number(get('year')),
    m: Number(get('month')),
    d: Number(get('day')),
    weekday: WEEKDAYS.indexOf(get('weekday')),
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
  };
}

export const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export const toHHMM = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

const OPEN = toMinutes(site.hours.open);
const CLOSE = toMinutes(site.hours.close);
const isOpenDay = (weekday: number) => site.hours.days.includes(weekday);

export interface OpenStatus {
  open: boolean;
  label: string;
}

export function openStatus(date = new Date()): OpenStatus {
  const now = berlinNow(date);
  if (isOpenDay(now.weekday) && now.minutes >= OPEN && now.minutes < CLOSE) {
    return { open: true, label: `Jetzt geöffnet · bis ${site.hours.close} Uhr` };
  }
  if (isOpenDay(now.weekday) && now.minutes < OPEN) {
    return { open: false, label: `Geschlossen · öffnet heute um ${site.hours.open} Uhr` };
  }
  const tomorrow = (now.weekday + 1) % 7;
  if (isOpenDay(tomorrow)) {
    return { open: false, label: `Geschlossen · öffnet morgen um ${site.hours.open} Uhr` };
  }
  return { open: false, label: 'Gerade geschlossen' };
}

export interface Slot {
  /** "2026-12-01T18:30" (restaurant local time) */
  value: string;
  day: 'Heute' | 'Morgen';
  time: string;
}

const dateKey = (y: number, m: number, d: number, plusDays = 0) => {
  const dt = new Date(Date.UTC(y, m - 1, d + plusDays));
  return dt.toISOString().slice(0, 10);
};

export function prepMinutes(mode: Mode) {
  return mode === 'pickup' ? orderSettings.prepMinutesPickup : orderSettings.prepMinutesDelivery;
}

/**
 * Time options for the checkout.
 * - asap: true when the restaurant is open and can still make the order before closing
 * - slots: pre-order times for today (remaining) and tomorrow
 */
export function orderTimes(mode: Mode, date = new Date()): { asap: boolean; asapLabel: string; slots: Slot[] } {
  const now = berlinNow(date);
  const prep = prepMinutes(mode);
  const step = orderSettings.slotStepMinutes;
  const lastSlot = CLOSE - step;
  const roundUp = (min: number) => Math.ceil(min / step) * step;
  const slots: Slot[] = [];

  const addDay = (day: Slot['day'], plusDays: number, from: number) => {
    for (let t = roundUp(from); t <= lastSlot; t += step) {
      slots.push({ value: `${dateKey(now.y, now.m, now.d, plusDays)}T${toHHMM(t)}`, day, time: toHHMM(t) });
    }
  };

  if (isOpenDay(now.weekday)) addDay('Heute', 0, Math.max(OPEN + prep, now.minutes + prep + step));
  if (isOpenDay((now.weekday + 1) % 7)) addDay('Morgen', 1, OPEN + prep);

  const open = isOpenDay(now.weekday) && now.minutes >= OPEN && now.minutes + prep <= CLOSE;
  const asapLabel =
    mode === 'pickup' ? `Abholbereit in ca. ${prep} Minuten` : `Lieferung in ca. ${prep} Minuten`;
  return { asap: open, asapLabel, slots };
}
