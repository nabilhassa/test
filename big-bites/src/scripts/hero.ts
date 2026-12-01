// Home hero: rising embers, mouse depth and the scroll-out effect.
const hero = document.querySelector<HTMLElement>('.hero');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

if (hero) {
  // ---- Embers ----
  const canvas = hero.querySelector<HTMLCanvasElement>('.hero-embers');
  if (canvas && !reduced) {
    const ctx = canvas.getContext('2d')!;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const small = window.innerWidth < 700;
    const COUNT = small ? 38 : 80;
    let w = 0;
    let h = 0;

    // pre-rendered glowing dot
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 64;
    const s = sprite.getContext('2d')!;
    const g = s.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,230,180,1)');
    g.addColorStop(0.18, 'rgba(255,170,70,0.95)');
    g.addColorStop(0.45, 'rgba(242,107,29,0.35)');
    g.addColorStop(1, 'rgba(242,107,29,0)');
    s.fillStyle = g;
    s.fillRect(0, 0, 64, 64);

    interface Ember { x: number; y: number; r: number; vy: number; vx: number; life: number; max: number; phase: number }
    const embers: Ember[] = [];
    const spawn = (e?: Ember, initial = false): Ember => {
      const max = 4 + Math.random() * 6;
      const n: Ember = e ?? ({} as Ember);
      n.x = Math.random() * w;
      n.y = initial ? Math.random() * h : h + 20;
      n.r = 2 + Math.random() * (small ? 5 : 7);
      n.vy = 25 + Math.random() * 55;
      n.vx = (Math.random() - 0.5) * 12;
      n.life = initial ? Math.random() * max : 0;
      n.max = max;
      n.phase = Math.random() * Math.PI * 2;
      return n;
    };
    const resize = () => {
      w = hero.clientWidth;
      h = hero.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    for (let i = 0; i < COUNT; i++) embers.push(spawn(undefined, true));
    window.addEventListener('resize', resize);

    let visible = true;
    let last = performance.now();
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) {
        last = performance.now();
        requestAnimationFrame(frame);
      }
    }).observe(hero);

    function frame(now: number) {
      if (!visible || document.hidden) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (const e of embers) {
        e.life += dt;
        e.y -= e.vy * dt;
        e.x += (e.vx + Math.sin(now / 700 + e.phase) * 14) * dt;
        const t = e.life / e.max;
        if (t >= 1 || e.y < -20) {
          spawn(e);
          continue;
        }
        const flicker = 0.65 + Math.sin(now / 90 + e.phase * 3) * 0.35;
        ctx.globalAlpha = Math.sin(Math.PI * t) * flicker;
        const size = e.r * 4 * (1 - t * 0.5);
        ctx.drawImage(sprite, e.x - size / 2, e.y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(frame);
    }
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && visible) {
        last = performance.now();
        requestAnimationFrame(frame);
      }
    });
  }

  // ---- Mouse depth ----
  if (finePointer && !reduced) {
    const layers = [...hero.querySelectorAll<HTMLElement>('[data-depth]')];
    let tx = 0, ty = 0, x = 0, y = 0, running = false;
    const loop = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      for (const el of layers) {
        const d = Number(el.dataset.depth);
        el.style.transform = `translate3d(${(x * d).toFixed(2)}px, ${(y * d).toFixed(2)}px, 0)`;
      }
      if (Math.abs(tx - x) + Math.abs(ty - y) > 0.001) requestAnimationFrame(loop);
      else running = false;
    };
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
      if (!running) {
        running = true;
        requestAnimationFrame(loop);
      }
    });
  }

  // ---- Scroll out: logo drifts down and fades as the page moves on ----
  if (!reduced) {
    let ticking = false;
    const update = () => {
      ticking = false;
      const p = Math.min(Math.max(window.scrollY / (hero.offsetHeight * 0.9), 0), 1);
      hero.style.setProperty('--hp', p.toFixed(3));
    };
    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  }
}
