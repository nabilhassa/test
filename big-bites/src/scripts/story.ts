// Burger scroll scene: each layer drops in during its part of the scroll.
const story = document.querySelector<HTMLElement>('.story');
const fx = document.documentElement.classList.contains('fx');

if (story && fx) {
  const layers = [...story.querySelectorAll<SVGGElement>('.st-layer')].map((el, i) => ({
    el,
    from: Number(el.dataset.from),
    to: Number(el.dataset.to),
    spin: (i % 2 ? 1 : -1) * (4 + (i % 3) * 3),
  }));
  const steps = [...story.querySelectorAll<HTMLElement>('[data-step]')];
  const bar = story.querySelector<HTMLElement>('.story-bar');
  const shadow = story.querySelector<SVGElement>('.st-shadow');
  const stepAt = [0, 0.2, 0.36, 0.5, 0.76];
  const clamp = (v: number) => Math.min(Math.max(v, 0), 1);
  // ease out with a small overshoot, like the layer landing on the stack
  const land = (t: number) => {
    const c1 = 1.5;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };
  let current = -1;
  let ticking = false;

  const update = () => {
    ticking = false;
    const r = story.getBoundingClientRect();
    const total = story.offsetHeight - window.innerHeight;
    const p = clamp(-r.top / total);
    for (const l of layers) {
      const t = clamp((p - l.from) / (l.to - l.from));
      const e = land(t);
      const y = (1 - e) * -700;
      const rot = (1 - t) * l.spin;
      l.el.style.opacity = t <= 0 ? '0' : String(clamp(t * 4));
      l.el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
    }
    if (shadow) shadow.style.opacity = String(0.3 + clamp(p * 1.4) * 0.7);
    let s = 0;
    stepAt.forEach((at, i) => {
      if (p >= at) s = i;
    });
    if (s !== current) {
      current = s;
      steps.forEach((el, i) => el.classList.toggle('on', i === s));
    }
    bar?.style.setProperty('--sp', p.toFixed(3));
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
