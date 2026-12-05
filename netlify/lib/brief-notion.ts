// Saves a project brief from the website into the Clients & Prospects database.
// A person who is already in Notion (same email, e.g. a prospect from outreach) is updated, not duplicated.
import { brief } from '../../src/data/brief.ts';
import { block, isHttp, langCode, nextStatus, prop, type Notion, type Props } from './notion.ts';

type Answers = Record<string, string | string[]>;

const val = (v: unknown) => (Array.isArray(v) ? v.map(String).join(', ') : String(v ?? ''));
const optionLabel = (o: unknown) => (typeof o === 'string' ? o : String((o as { label?: string })?.label ?? ''));

function optionsOf(lang: string, id: string): string[] {
  const steps = (brief as Record<string, { steps: { questions: { id: string; options?: unknown[] }[] }[] }>)[lang]?.steps ?? [];
  for (const s of steps) for (const q of s.questions) if (q.id === id) return (q.options ?? []).map(optionLabel);
  return [];
}

/** The English wording of an answer given in German or Arabic (same position in the option list). */
export function toEnglish(id: string, value: string, lang: string): string {
  if (lang === 'en') return value;
  const i = optionsOf(lang, id).indexOf(value);
  return i >= 0 ? optionsOf('en', id)[i] ?? value : value;
}

// English answers → option names in the Notion database
const SERVICE: Record<string, string> = { 'Not sure yet / need guidance': 'Not sure yet' };
const BUDGET: Record<string, string> = {
  '€500 – €1,000': '€500 – €1000',
  '€1,000 – €3,000': '€1000 – €3000',
  '€3,000 – €10,000': '€3000 – €10000',
  '€10,000+': '€10000+',
  'Not sure yet': 'Not sure yet',
};
const TIMELINE: Record<string, string> = {
  'Urgent (needed in 7 days)': 'Urgent (7 days)',
  'Standard (14+ days is fine)': 'Standard (14+ days)',
  'Flexible (2+ months)': 'Flexible (2+ months)',
  'Not sure yet': 'Not sure yet',
};

/** An ISO call time from the Cal.com embed, or null for "Not booked yet" and other text. */
export function callStart(a: Answers): string | null {
  const s = val(a.callTime);
  return /^\d{4}-\d{2}-\d{2}T/.test(s) && !isNaN(Date.parse(s)) ? new Date(s).toISOString() : null;
}

export function briefProperties(a: Answers, lang: string, now = new Date()): { create: Props; update: Props } {
  const en = (id: string) => (a[id] === undefined ? '' : toEnglish(id, val(a[id]), lang));
  const shared: Props = {};
  const set = (k: string, v: unknown) => (shared[k] = v);

  const email = val(a.email).trim().toLowerCase();
  set('Email', prop.email(email));
  if (a.phone) set('Phone', prop.phone(val(a.phone)));
  const handle = val(a.profile).trim();
  if (isHttp(handle)) set('Profile', prop.url(handle));
  const brand = [val(a.brand).trim(), handle && !isHttp(handle) ? handle : ''].filter(Boolean).join(' · ');
  if (brand) set('Brand / Creator', prop.text(brand));
  if (a.clientType) set('Client type', prop.select(en('clientType')));
  if (a.service) set('Service', prop.select(SERVICE[en('service')] ?? en('service')));
  if (a.budget && BUDGET[en('budget')]) set('Budget', prop.select(BUDGET[en('budget')]));
  if (a.timeline && TIMELINE[en('timeline')]) set('Timeline', prop.select(TIMELINE[en('timeline')]));
  set('Brief received', prop.date(now.toISOString()));
  set('Last contact', prop.date(now.toISOString()));

  const start = callStart(a);
  if (start) {
    set('Call date', prop.date(start));
    set('Next step', prop.text('Prepare the call: watch 2 of their videos, write 3 questions'));
  } else {
    set('Next follow-up', prop.date(now.toISOString().slice(0, 10)));
    set('Next step', prop.text('Reply to the brief and offer a call'));
  }
  if (isHttp(a.videoLink)) set('Video link', prop.url(val(a.videoLink)));

  const create: Props = {
    ...shared,
    Name: prop.title(val(a.name).trim() || email),
    Status: prop.status(start ? 'Call booked' : 'New brief'),
    Source: prop.select('Website brief'),
    Language: prop.select(langCode(lang)),
  };
  return { create, update: shared };
}

export function briefBlocks(a: Answers, labels: Record<string, string>, now = new Date()): ReturnType<typeof block.bullet>[] {
  const day = now.toISOString().slice(0, 10);
  const rows = Object.keys(labels)
    .filter((k) => a[k] !== undefined && k !== 'consent')
    .map((k) => block.bullet(labels[k], val(a[k])));
  return [block.heading(`${day} · Project brief from the website`), ...rows];
}

export async function saveBriefToNotion(notion: Notion, a: Answers, lang: string, labels: Record<string, string>) {
  const email = val(a.email).trim().toLowerCase();
  const { create, update } = briefProperties(a, lang);
  const children = briefBlocks(a, labels);
  const existing = await notion.findByEmail(email);
  if (!existing) {
    await notion.create(create, children);
    return 'created';
  }
  const status = nextStatus(existing.status, callStart(a) ? 'Call booked' : 'New brief');
  await notion.update(existing.id, { ...update, ...(status ? { Status: prop.status(status) } : {}) });
  await notion.append(existing.id, children);
  return 'updated';
}
