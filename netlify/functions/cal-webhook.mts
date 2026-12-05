// POST /api/cal-webhook: Cal.com booking events → Client Hub in Notion.
//
// Every booking (from the website brief, a link in a DM, or cal.com directly) creates the person
// in Notion, or updates them if they are already there (matched by email):
//   BOOKING_CREATED / BOOKING_RESCHEDULED → Status "Call booked", call date, video link
//   BOOKING_CANCELLED                     → Status back to "Replied", call date cleared, follow-up today
//
// Setup (Cal.com → Settings → Developer → Webhooks → New):
//   Subscriber URL  https://mnhxmotion.com/api/cal-webhook
//   Events          Booking created, Booking rescheduled, Booking cancelled
//   Secret          a long random string, also saved in Netlify as CAL_WEBHOOK_SECRET
//
// Environment variables: CAL_WEBHOOK_SECRET (required), NOTION_TOKEN (required), NOTION_CLIENTS_DB (optional)

import { createHmac, timingSafeEqual } from 'node:crypto';
import { block, isHttp, langCode, nextStatus, notionFromEnv, prop, type Notion, type Props } from '../lib/notion.ts';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

export function validSignature(raw: string, signature: string | null, secret: string): boolean {
  if (!signature) return false;
  const expected = createHmac('sha256', secret).update(raw).digest('hex');
  const a = Buffer.from(signature.trim().toLowerCase());
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

type Booking = {
  email: string;
  name: string;
  start: string | null;
  end: string | null;
  video: string | null;
  title: string;
  notes: string;
  language: string;
};

export function readBooking(payload: Record<string, any>): Booking {
  const attendee = payload.attendees?.[0] ?? {};
  const responses = payload.responses ?? {};
  const email = String(attendee.email ?? responses.email?.value ?? '').trim().toLowerCase();
  const name = String(attendee.name ?? responses.name?.value ?? '').trim() || email;
  const video = [payload.metadata?.videoCallUrl, payload.videoCallData?.url, payload.location].find(isHttp) ?? null;
  const iso = (s: unknown) => (typeof s === 'string' && !isNaN(Date.parse(s)) ? new Date(s).toISOString() : null);
  return {
    email,
    name,
    start: iso(payload.startTime),
    end: iso(payload.endTime),
    video,
    title: String(payload.title ?? payload.eventTitle ?? 'Call'),
    notes: String(payload.additionalNotes ?? responses.notes?.value ?? '').trim(),
    language: langCode(attendee.language?.locale ?? attendee.locale),
  };
}

const fmt = (iso: string | null) => (iso ? iso.replace('T', ' ').slice(0, 16) + ' UTC' : 'unknown time');

export async function handleEvent(notion: Notion, trigger: string, b: Booking, now = new Date()) {
  const today = now.toISOString().slice(0, 10);
  const existing = await notion.findByEmail(b.email);

  if (trigger === 'BOOKING_CANCELLED') {
    if (!existing) return 'ignored';
    const props: Props = {
      'Call date': prop.noDate(),
      'Next follow-up': prop.date(today),
      'Next step': prop.text('Call cancelled: offer a new time'),
    };
    if (existing.status === 'Call booked') props.Status = prop.status('Replied');
    await notion.update(existing.id, props);
    await notion.append(existing.id, [block.paragraph(`${today} · Call for ${fmt(b.start)} was cancelled in Cal.com.`)]);
    return 'cancelled';
  }

  const rescheduled = trigger === 'BOOKING_RESCHEDULED';
  const props: Props = {
    'Next step': prop.text('Prepare the call: watch 2 of their videos, write 3 questions'),
    'Last contact': prop.date(now.toISOString()),
  };
  if (b.start) {
    props['Call date'] = prop.date(b.start, b.end ?? undefined);
    props['Next follow-up'] = prop.date(b.start.slice(0, 10));
  }
  if (b.video) props['Video link'] = prop.url(b.video);
  const note = [
    block.paragraph(`${today} · ${rescheduled ? 'Call rescheduled to' : 'Call booked for'} ${fmt(b.start)} via Cal.com (${b.title}).`),
    ...(b.notes ? [block.bullet('Their note', b.notes)] : []),
  ];

  if (!existing) {
    await notion.create(
      {
        ...props,
        Name: prop.title(b.name),
        Email: prop.email(b.email),
        Status: prop.status('Call booked'),
        Source: prop.select('Cal.com booking'),
        Language: prop.select(b.language),
      },
      note,
    );
    return 'created';
  }
  const status = nextStatus(existing.status, 'Call booked');
  await notion.update(existing.id, { ...props, ...(status ? { Status: prop.status(status) } : {}) });
  await notion.append(existing.id, note);
  return 'updated';
}

const HANDLED = ['BOOKING_CREATED', 'BOOKING_RESCHEDULED', 'BOOKING_CANCELLED'];

export default async (req: Request) => {
  if (req.method !== 'POST') return json({ ok: false, error: 'method not allowed' }, 405);
  const env = (k: string) => (globalThis as { Netlify?: { env: { get(k: string): string | undefined } } }).Netlify?.env.get(k) ?? process.env[k];

  const secret = env('CAL_WEBHOOK_SECRET');
  if (!secret) {
    console.error('CAL_WEBHOOK_SECRET is not set');
    return json({ ok: false, error: 'not configured' }, 500);
  }
  const raw = await req.text();
  if (!validSignature(raw, req.headers.get('x-cal-signature-256'), secret)) return json({ ok: false, error: 'invalid signature' }, 401);

  let body: { triggerEvent?: string; payload?: Record<string, any> };
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ ok: false, error: 'invalid json' }, 400);
  }
  const trigger = String(body.triggerEvent ?? '');
  if (!HANDLED.includes(trigger)) return json({ ok: true, ignored: trigger || 'no event' }); // e.g. Cal.com's "Ping test"

  const booking = readBooking(body.payload ?? {});
  if (!booking.email) return json({ ok: true, ignored: 'no attendee email' });

  const notion = notionFromEnv(env);
  if (!notion) {
    console.error('NOTION_TOKEN is not set');
    return json({ ok: false, error: 'notion not configured' }, 500);
  }
  try {
    const result = await handleEvent(notion, trigger, booking);
    return json({ ok: true, result });
  } catch (e) {
    console.error(e);
    return json({ ok: false, error: 'notion failed' }, 502);
  }
};

export const config = { path: '/api/cal-webhook' };
