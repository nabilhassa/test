// Builds the Big Bites logo SVG from the traced paths in data/logo.ts.
// Used inline (animated hero) and as the static file /logo.svg (header, footer).
import { LOGO_H, LOGO_W, logo, type LogoPart } from '../data/logo';

const ORANGE = '#f56b18';
const CREAM = '#f4ebdd';
// slightly lighter / darker rim to the lower left, like the printed logo
const RIM_CREAM = '#5d5853';
const RIM_ORANGE = '#82300b';
const RIM = 'translate(-5 5)';

const part = (p: LogoPart, fill: string, rim: string | null, cls = '', i?: number) =>
  `<g${cls ? ` class="${cls}"` : ''}${i !== undefined ? ` style="--i:${i}"` : ''}>` +
  (rim ? `<path d="${p.d}" fill="${rim}" transform="${RIM}"/>` : '') +
  `<path d="${p.d}" fill="${fill}"/></g>`;

export function logoSvg({ title = 'Big Bites Kitchen – Est. 2026', className = '', standalone = false } = {}) {
  const frame =
    logo.frame.map((p) => part(p, CREAM, RIM_CREAM)).join('') +
    logo.bars.map((p) => part(p, ORANGE, null)).join('') +
    logo.est.map((p) => part(p, CREAM, null)).join('') +
    logo.year.map((p) => part(p, CREAM, null)).join('') +
    logo.kitchen.map((p, i) => part(p, CREAM, null, 'lg-k', i)).join('');
  const bun = logo.bun.map((p) => part(p, ORANGE, RIM_ORANGE)).join('') + logo.bunGloss.map((p) => part(p, CREAM, null, 'lg-gloss')).join('');
  const big = logo.big.map((p, i) => part(p, CREAM, RIM_CREAM, 'lg-l', i)).join('');
  const bites = logo.bites.map((p, i) => part(p, ORANGE, RIM_ORANGE, 'lg-l', i)).join('');
  const patty = logo.patty.map((p) => part(p, ORANGE, RIM_ORANGE)).join('') + logo.pattyGloss.map((p) => part(p, CREAM, null, 'lg-gloss')).join('');

  const ns = standalone ? ' xmlns="http://www.w3.org/2000/svg"' : '';
  // extra room on the left/bottom for the rim shadow
  return (
    `<svg${ns}${className ? ` class="${className}"` : ''} viewBox="-6 0 ${LOGO_W + 6} ${LOGO_H + 6}" role="img" aria-label="${title}">` +
    `<title>${title}</title>` +
    `<g class="lg-frame">${frame}</g>` +
    `<g class="lg-patty">${patty}</g>` +
    `<g class="lg-bites">${bites}</g>` +
    `<g class="lg-big">${big}</g>` +
    `<g class="lg-bun">${bun}</g>` +
    `</svg>`
  );
}

export const LOGO_RATIO = (LOGO_W + 6) / (LOGO_H + 6);
