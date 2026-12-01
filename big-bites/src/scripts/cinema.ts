// Page-wide cinematic effects: smooth scrolling, movie-title text reveals,
// scroll reveals, parallax, spotlight cards and a soft cursor light.
import Lenis from 'lenis';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const root = document.documentElement;
root.classList.add('fx-ready');

// ---- Smooth scrolling (stops while the cart / product panel is open) ----
if (!reduced) {
  const lenis = new Lenis({
    duration: 1.1,
    smoothWheel: true,
    anchors: { offset: -150 },
    prevent: (node: HTMLElement) => !!node.closest?.('.layer, .hl-track, .m-nav ul, [data-lenis-prevent]'),
  });
  const raf = (t: number) => {
    lenis.raf(t);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
  new MutationObserver(() => (document.body.classList.contains('lock') ? lenis.stop() : lenis.start())).observe(document.body, {
    attributes: true,
    attributeFilter: ['class'],
  });
}

// ---- Header becomes solid after scrolling ----
const onScrollHeader = () => document.body.classList.toggle('scrolled', window.scrollY > 24);
window.addEventListener('scroll', onScrollHeader, { passive: true });
onScrollHeader();

// ---- Split headings into words for a movie-title reveal ----
document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
  let i = 0;
  const walk = (node: Node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        (child.textContent ?? '').split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(' '));
            return;
          }
          const w = document.createElement('span');
          w.className = 'w';
          const wi = document.createElement('span');
          wi.className = 'wi';
          wi.style.setProperty('--wi', String(i++));
          wi.textContent = part;
          w.appendChild(wi);
          frag.appendChild(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE && !(child as HTMLElement).matches('br, svg, .i')) {
        walk(child);
      }
    });
  };
  walk(el);
  el.classList.add('split-ready');
});

// ---- Reveal on scroll ----
const reveal = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target as HTMLElement;
      el.classList.add('in');
      reveal.unobserve(el);
      // once the words have risen, stop clipping them (so the glow is not cut off)
      if (el.hasAttribute('data-split')) setTimeout(() => el.classList.add('done'), 1100 + el.querySelectorAll('.wi').length * 70);
    }),
  { rootMargin: '0px 0px -8% 0px', threshold: 0 },
);
document.querySelectorAll<HTMLElement>('[data-reveal], [data-split], [data-stagger]').forEach((el) => {
  if (el.hasAttribute('data-stagger')) {
    [...el.children].forEach((c, n) => (c as HTMLElement).style.setProperty('--d', `${Math.min(n, 12) * 70}ms`));
  }
  reveal.observe(el);
});

// ---- Parallax: data-parallax="0.15" moves the element slower/faster than the page ----
const plx = [...document.querySelectorAll<HTMLElement>('[data-parallax]')];
if (plx.length && !reduced) {
  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = window.innerHeight;
    for (const el of plx) {
      const r = el.parentElement!.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) continue;
      const speed = Number(el.dataset.parallax) || 0.1;
      const offset = (r.top + r.height / 2 - vh / 2) * speed;
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    }
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  update();
}

// ---- Spotlight cards and cursor light (mouse only) ----
if (finePointer && !reduced) {
  document.addEventListener('pointermove', (e) => {
    const card = (e.target as HTMLElement).closest?.<HTMLElement>('.spot');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  });

  const light = document.createElement('div');
  light.className = 'cursor-light';
  light.setAttribute('aria-hidden', 'true');
  document.body.appendChild(light);
  let tx = window.innerWidth / 2;
  let ty = window.innerHeight / 3;
  let x = tx;
  let y = ty;
  let moving = false;
  const loop = () => {
    x += (tx - x) * 0.12;
    y += (ty - y) * 0.12;
    light.style.transform = `translate3d(${x - 300}px, ${y - 300}px, 0)`;
    if (Math.abs(tx - x) + Math.abs(ty - y) > 0.5) requestAnimationFrame(loop);
    else moving = false;
  };
  window.addEventListener('pointermove', (e) => {
    tx = e.clientX;
    ty = e.clientY;
    light.classList.add('on');
    if (!moving) {
      moving = true;
      requestAnimationFrame(loop);
    }
  }, { passive: true });
  document.addEventListener('pointerleave', () => light.classList.remove('on'));
}
