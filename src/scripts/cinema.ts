// Cinematic motion layer: decode effect on section labels, word-by-word light-up while scrolling,
// hero "dolly out" on scroll. All of it is skipped for reduced motion.

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const rtl = document.documentElement.dir === 'rtl';

if (!reduced) {
  // ---- 1. Section labels decode like a timecode until the word is set (Latin only) ----
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+';
  const decode = (el: HTMLElement) => {
    const final = el.dataset.text ?? '';
    const dur = 900 + final.length * 18;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      let out = '';
      for (let i = 0; i < final.length; i++) {
        const ch = final[i];
        // letters lock in from left to right; spaces never scramble
        if (ch === ' ' || i / final.length < p * 1.15 - 0.15) out += ch;
        else out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = final;
    };
    requestAnimationFrame(tick);
  };
  const kickers = [...document.querySelectorAll<HTMLElement>('.kicker')].filter((k) => !rtl && !k.closest('.hero') && /[A-Za-z]/.test(k.textContent ?? ''));
  kickers.forEach((k) => {
    // decode only the label's own text node; keep it readable for screen readers
    k.dataset.text = (k.textContent ?? '').trim();
    k.setAttribute('aria-label', k.dataset.text);
  });
  const kio = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        kio.unobserve(e.target);
        decode(e.target as HTMLElement);
      }
    },
    { rootMargin: '0px 0px -10% 0px' },
  );
  kickers.forEach((k) => kio.observe(k));

  // ---- 2. "Why work with us" text lights up word by word as you scroll through it ----
  const scrub = document.querySelector<HTMLElement>('[data-scrub]');
  let words: HTMLElement[] = [];
  if (scrub) {
    const parts = (scrub.textContent ?? '').split(/(\s+)/);
    scrub.textContent = '';
    for (const part of parts) {
      if (/^\s+$/.test(part) || !part) {
        scrub.appendChild(document.createTextNode(part));
        continue;
      }
      const s = document.createElement('span');
      s.className = 'sw';
      s.textContent = part;
      scrub.appendChild(s);
      words.push(s);
    }
    scrub.classList.add('scrubbing');
  }

  // ---- 3. Hero dolly-out: as you scroll away, the text drifts up out of focus and the eye moves closer ----
  const hero = document.querySelector<HTMLElement>('.hero');
  const heroText = hero?.querySelector<HTMLElement>('.content') ?? null;

  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = window.innerHeight;
    if (hero) {
      const p = Math.min(1, Math.max(0, window.scrollY / (hero.offsetHeight * 0.85)));
      hero.style.setProperty('--hp', p.toFixed(3));
      // phones: the text sits below the eye, so it only fades once it starts leaving the top of the screen
      if (heroText) {
        const r = heroText.getBoundingClientRect();
        const cp = Math.min(1, Math.max(0, (90 - r.height * 0.3 - r.top) / (r.height * 0.6)));
        hero.style.setProperty('--cp', cp.toFixed(3));
      }
    }
    if (scrub && words.length) {
      const r = scrub.getBoundingClientRect();
      // 0 when the paragraph enters the lower part of the screen, 1 when it reaches the upper third
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.85 - vh * 0.3 + r.height * 0.6)));
      const lit = p * words.length;
      words.forEach((w, i) => w.style.setProperty('--lit', Math.min(1, Math.max(0, lit - i)).toFixed(2)));
    }
  };
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
}
