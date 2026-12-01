// Simple line icons (24×24, stroke = currentColor). Used as raw SVG strings
// so both Astro components and Preact islands can render them.

const paths: Record<string, string> = {
  burger:
    '<path d="M4 10.5C4 6.9 7.6 4 12 4s8 2.9 8 6.5H4z"/><path d="M9 7.4h.01M12 6.4h.01M15 7.4h.01"/><path d="M3 13.6h18"/><path d="M5 17h14a1 1 0 0 1 1 1v.4a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 18.4V18a1 1 0 0 1 1-1z"/>',
  chicken:
    '<path d="M15.2 3.5a5.3 5.3 0 0 1 0 10.6c-1.2 0-2.3-.4-3.1-1l-3.6 3.6a2.1 2.1 0 1 1-2.6 2.7 2.1 2.1 0 1 1-2.7-2.6 2.1 2.1 0 1 1 2.6-.1l3.6-3.6a5.3 5.3 0 0 1 5.8-9.6z"/>',
  wrap: '<path d="M5.5 20.5 3.5 18.5l9-12.5 5.5-2.5-2.5 5.5z"/><path d="M8 13.5l2.5 2.5"/><path d="M11 9.5l3.5 3.5"/><path d="M15.5 8.5l-1-1"/>',
  mac: '<path d="M3 12h18a9 8 0 0 1-18 0z"/><path d="M6.5 12a2 2 0 0 1 3.6-1.2M10 12a2 2 0 0 1 4 0M14 12a2 2 0 0 1 3.6-1.2"/><path d="M8 4.5c0 1 1 1.2 1 2.2M12 4c0 1 1 1.2 1 2.2"/>',
  bowl: '<path d="M3 11h18a9 8.5 0 0 1-18 0z"/><path d="M7.5 11c0-2 1.4-3.2 3-3.2M12 11c0-2.6 1.8-4.3 4-4.3"/><path d="M9 20.5h6"/>',
  fries: '<path d="M6 10h12l-1.6 10.5H7.6z"/><path d="M8.2 10V4.5M10.6 10V3.2M13.4 10V3.6M15.8 10V5"/><path d="M9.5 14.5a2.5 2.5 0 0 0 5 0"/>',
  dip: '<path d="M4.5 11h15l-1.6 8.4a1.5 1.5 0 0 1-1.5 1.1H7.6a1.5 1.5 0 0 1-1.5-1.1z"/><path d="M7.5 11c0-2.2 2-3.6 4.5-3.6s4.5 1.4 4.5 3.6"/><path d="M12 7.4V5"/>',
  shake: '<path d="M7 8.5h10l-1.4 12H8.4z"/><path d="M6 8.5h12"/><path d="M8 8.5a4 4 0 0 1 8 0"/><path d="M13 4.6 15.4 2"/>',
  drink: '<rect x="7" y="3" width="10" height="18" rx="2.2"/><path d="M7 7h10M7 17h10"/><path d="M10.5 10.5h3v3h-3z"/>',
  dessert: '<path d="M6 12.5h12l-1.6 7.5H7.6z"/><path d="M5.5 12.5a6.5 5 0 0 1 13 0"/><path d="M12 5.2v2.3"/><path d="M9.5 16v2M12 16v2M14.5 16v2"/>',
  truck: '<path d="M2.5 6h10.5v10H2.5z"/><path d="M13 9h4.2l3.3 3.6V16H13"/><circle cx="6.5" cy="17.6" r="1.9"/><circle cx="16.8" cy="17.6" r="1.9"/>',
  bag: '<path d="M5 8h14l-1.1 11.6a1.5 1.5 0 0 1-1.5 1.4H7.6a1.5 1.5 0 0 1-1.5-1.4z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
  pin: '<path d="M12 21s7-6.1 7-11.5a7 7 0 0 0-14 0C5 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  phone:
    '<path d="M5.2 3.5h3l1.8 4.8-2.3 1.5a11 11 0 0 0 6.5 6.5l1.5-2.3 4.8 1.8v3a2 2 0 0 1-2.1 2A16.5 16.5 0 0 1 3.2 5.6a2 2 0 0 1 2-2.1z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="M5 12.5 9.5 17 19 7.5"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  chevron: '<path d="M6 9l6 6 6-6"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/>',
  cash: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  wallet: '<path d="M4 7.5h14.5a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5.5A2 2 0 0 1 3.5 18V6a2 2 0 0 1 2-2H16"/><path d="M16 13.5h.01"/>',
  flame: '<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.9 3.3-5.8 3.9-10.3 2.6 1.6 4 4.2 3.9 6.6 1-.6 1.7-1.7 2-3 1.8 1.7 3.2 4 3.2 6.7 0 3.6-2.6 6.2-6.5 6.2z"/>',
};

export type IconName = keyof typeof paths;

export function icon(name: string, size = 24, stroke = 1.8): string {
  const body = paths[name] ?? paths.info;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
}
