import { useEffect, useState } from 'preact/hooks';
import { openStatus, type OpenStatus } from '../../lib/hours';
import { site } from '../../data/site';

export default function StatusPill() {
  const [s, setS] = useState<OpenStatus | null>(null);
  useEffect(() => {
    const update = () => setS(openStatus());
    update();
    const t = setInterval(update, 60_000);
    return () => clearInterval(t);
  }, []);
  return (
    <span class={`pill ${s ? (s.open ? 'open' : 'closed') : ''}`}>
      <span class="dot" />
      {s ? s.label : `Täglich ${site.hours.open} – ${site.hours.close} Uhr`}
    </span>
  );
}
