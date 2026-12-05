// Minimal Notion client for the Clients & Prospects database (Client Hub).
//
// Environment variables (Netlify → Site configuration → Environment variables):
//   NOTION_TOKEN       required. Secret of the "MNH Website" integration (connected to the Client Hub page)
//   NOTION_CLIENTS_DB  optional. Database ID; defaults to the Clients & Prospects database

const API = 'https://api.notion.com/v1';
const VERSION = '2022-06-28';
export const DEFAULT_CLIENTS_DB = '702213e171ea4f0eaec76bb3ec7943c6';

export type Props = Record<string, unknown>;
export type Block = Record<string, unknown>;
export type ClientPage = { id: string; status: string | null; source: string | null };

// Statuses an automatic update may move forward from. Anything later in the pipeline
// (Proposal sent, In production, Won) is never changed by the website or Cal.com.
const EARLY = ['Prospect', 'Contacted', 'Replied', 'New brief', 'Lost'];

/** The status to write, or undefined to leave the current one untouched. */
export function nextStatus(current: string | null, wanted: 'New brief' | 'Call booked'): string | undefined {
  if (!current) return wanted;
  if (current === wanted) return undefined;
  if (wanted === 'Call booked') return EARLY.includes(current) ? wanted : undefined;
  // "New brief" only replaces the outreach stages, never a booked call
  return ['Prospect', 'Contacted', 'Replied', 'Lost'].includes(current) ? wanted : undefined;
}

const rich = (s: string) =>
  (s.match(/[\s\S]{1,2000}/g) ?? []).slice(0, 50).map((content) => ({ type: 'text', text: { content } }));

export const prop = {
  title: (s: string) => ({ title: rich(s.slice(0, 2000)) }),
  text: (s: string) => ({ rich_text: rich(s) }),
  email: (s: string) => ({ email: s }),
  phone: (s: string) => ({ phone_number: s }),
  url: (s: string) => ({ url: s }),
  select: (name: string) => ({ select: { name } }),
  status: (name: string) => ({ status: { name } }),
  date: (start: string, end?: string) => ({ date: end ? { start, end } : { start } }),
  noDate: () => ({ date: null }),
};

export const block = {
  heading: (s: string): Block => ({ object: 'block', type: 'heading_3', heading_3: { rich_text: rich(s) } }),
  paragraph: (s: string): Block => ({ object: 'block', type: 'paragraph', paragraph: { rich_text: rich(s) } }),
  bullet: (label: string, value: string): Block => ({
    object: 'block',
    type: 'bulleted_list_item',
    bulleted_list_item: {
      rich_text: [
        { type: 'text', text: { content: `${label}: ` }, annotations: { bold: true } },
        ...rich(value),
      ],
    },
  }),
};

export class Notion {
  private token: string;
  private db: string;
  constructor(token: string, db: string = DEFAULT_CLIENTS_DB) {
    this.token = token;
    this.db = db;
  }

  private async req(path: string, method: string, body?: unknown) {
    const res = await fetch(`${API}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Notion-Version': VERSION,
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error(`Notion ${method} ${path} ${res.status}: ${await res.text()}`);
    return res.json() as Promise<Record<string, any>>;
  }

  /** Finds a person by email address (the key that links briefs, bookings and manual entries). */
  async findByEmail(email: string): Promise<ClientPage | null> {
    const data = await this.req(`/databases/${this.db}/query`, 'POST', {
      filter: { property: 'Email', email: { equals: email } },
      page_size: 1,
    });
    const page = data.results?.[0];
    if (!page) return null;
    return {
      id: page.id,
      status: page.properties?.Status?.status?.name ?? null,
      source: page.properties?.Source?.select?.name ?? null,
    };
  }

  async create(properties: Props, children: Block[] = []) {
    return this.req('/pages', 'POST', { parent: { database_id: this.db }, properties, children: children.slice(0, 100) });
  }

  async update(id: string, properties: Props) {
    return this.req(`/pages/${id}`, 'PATCH', { properties });
  }

  async append(id: string, children: Block[]) {
    if (!children.length) return;
    return this.req(`/blocks/${id}/children`, 'PATCH', { children: children.slice(0, 100) });
  }
}

type Env = (k: string) => string | undefined;

/** A Notion client when NOTION_TOKEN is set, otherwise null (the feature is simply off). */
export function notionFromEnv(env: Env): Notion | null {
  const token = env('NOTION_TOKEN');
  if (!token) return null;
  return new Notion(token, (env('NOTION_CLIENTS_DB') || DEFAULT_CLIENTS_DB).replace(/-/g, ''));
}

export const LANGUAGE: Record<string, string> = { en: 'EN', de: 'DE', ar: 'AR' };
export const langCode = (l: unknown) => LANGUAGE[String(l ?? '').slice(0, 2).toLowerCase()] ?? 'EN';
export const isHttp = (s: unknown): s is string => typeof s === 'string' && /^https?:\/\//i.test(s);
