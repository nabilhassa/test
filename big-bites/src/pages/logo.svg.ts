import type { APIRoute } from 'astro';
import { logoSvg } from '../lib/logoSvg';

export const GET: APIRoute = () =>
  new Response(logoSvg({ standalone: true }), {
    headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' },
  });
