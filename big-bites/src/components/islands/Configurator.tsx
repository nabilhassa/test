import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { additiveLegend, allergenLegend, allergenNote, categories, getProduct, type Choice, type OptionGroup } from '../../data/menu';
import { euro } from '../../lib/money';
import { defaultConfig, unitPrice, validate, visibleGroups, type LineConfig } from '../../lib/pricing';
import { addToCart, cart, updateLine } from '../../lib/store';
import { Codes, Icon, Stepper } from './ui';

const legendText = (codes: string | undefined, legend: [string, string][]) =>
  (codes ?? '')
    .replace(/\(.*?\)/g, '')
    .split(/[,+]/)
    .map((c) => c.trim())
    .filter(Boolean)
    .map((c) => legend.find(([k]) => k === c))
    .filter(Boolean) as [string, string][];

interface Props {
  productId: string;
  editUid?: string;
  onClose: () => void;
}

export default function Configurator({ productId, editUid, onClose }: Props) {
  const p = getProduct(productId)!;
  const editing = editUid ? cart.value.find((l) => l.uid === editUid) : undefined;
  const [cfg, setCfg] = useState<LineConfig>(() =>
    editing ? JSON.parse(JSON.stringify(editing.cfg)) : defaultConfig(p),
  );
  const [qty, setQty] = useState(editing?.qty ?? 1);
  const [showErrors, setShowErrors] = useState(false);
  // Extras that already have a choice (when editing) start opened; afterwards the visitor opens/closes them
  const [openAtStart] = useState(() => new Set(Object.keys(editing?.cfg.sel ?? {}).filter((k) => editing!.cfg.sel[k].length)));
  const bodyRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const errors = validate(p, cfg);
  const groups = visibleGroups(p, cfg);
  const total = unitPrice(p, cfg) * qty;
  const category = categories.find((c) => c.id === p.category);

  const choiceGroups = groups.filter((g) => g.kind === 'choice');
  const extraGroups = groups.filter((g) => g.kind === 'extra');
  const menuGroups = groups.filter((g) => g.kind === 'menu');
  const removable = (p.ingredients ?? []).filter((i) => !(p.core ?? []).includes(i));

  useEffect(() => {
    dialogRef.current?.focus();
  }, []);

  const pick = (g: OptionGroup, c: Choice) => {
    setCfg((prev) => {
      const cur = prev.sel[g.id] ?? [];
      let next: string[];
      if (g.type === 'single') next = [c.id];
      else if (cur.includes(c.id)) next = cur.filter((x) => x !== c.id);
      else if (g.max && cur.length >= g.max) next = cur;
      else next = [...cur, c.id];
      return { ...prev, sel: { ...prev.sel, [g.id]: next } };
    });
  };

  const toggleIngredient = (name: string) =>
    setCfg((prev) => ({
      ...prev,
      removed: prev.removed.includes(name) ? prev.removed.filter((x) => x !== name) : [...prev.removed, name],
    }));

  const submit = () => {
    if (Object.keys(errors).length) {
      setShowErrors(true);
      requestAnimationFrame(() => {
        bodyRef.current?.querySelector('[data-error]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      return;
    }
    // drop selections of hidden groups (e.g. menu drink when "Nur das Gericht")
    const visible = new Set(groups.map((g) => g.id));
    const clean: LineConfig = {
      ...cfg,
      sel: Object.fromEntries(Object.entries(cfg.sel).filter(([k, v]) => visible.has(k) && v.length)),
      note: cfg.note?.trim().slice(0, 200),
    };
    if (editing) updateLine(editing.uid, clean, qty);
    else addToCart(p.id, clean, qty);
    onClose();
  };

  const allergens = useMemo(() => legendText(p.allergens, allergenLegend), [p]);
  const additives = useMemo(() => legendText(p.additives, additiveLegend), [p]);

  const renderChoices = (g: OptionGroup) => {
    const selected = cfg.sel[g.id] ?? [];
    const many = g.choices.length > 6;
    return (
      <div class={`opts ${many ? 'grid' : ''}`} role={g.type === 'single' ? 'radiogroup' : 'group'} aria-label={g.title}>
        {g.choices.map((c) => {
          const on = selected.includes(c.id);
          return (
            <button
              type="button"
              key={c.id}
              class={`opt ${on ? 'on' : ''} ${g.type}`}
              role={g.type === 'single' ? 'radio' : 'checkbox'}
              aria-checked={on}
              onClick={() => pick(g, c)}
            >
              <span class="mark" aria-hidden="true">{on && <Icon n="check" size={14} stroke={3} />}</span>
              <span class="txt">
                <span class="lbl">
                  {c.label} <Codes allergens={c.allergens} additives={c.additives} />
                </span>
                {c.info && <span class="info">{c.info}</span>}
              </span>
              {!!c.price && <span class="add">+{euro(c.price)}</span>}
            </button>
          );
        })}
      </div>
    );
  };

  const groupHead = (g: OptionGroup) => (
    <div class="g-head">
      <h3>{g.title}</h3>
      {g.type === 'single' && g.required ? <span class="req">Pflicht</span> : g.hint ? <span class="hint">{g.hint}</span> : null}
    </div>
  );

  const err = (id: string) =>
    showErrors && errors[id] ? (
      <p class="g-err" data-error>
        <Icon n="info" size={16} /> {errors[id]}
      </p>
    ) : null;

  const menuOn = (cfg.sel.menu ?? [])[0] === 'ja';

  return (
    <div class="cfg" role="dialog" aria-modal="true" aria-labelledby="cfg-title" tabIndex={-1} ref={dialogRef}>
      <header class="cfg-top">
        <div>
          <p class="eyebrow">{category?.short}</p>
          <h2 id="cfg-title" class="display">
            {p.name} <Codes allergens={p.allergens} additives={p.additives} />
          </h2>
        </div>
        <button type="button" class="icon-btn" onClick={onClose} aria-label="Schließen">
          <Icon n="close" />
        </button>
      </header>

      <div class="cfg-body" ref={bodyRef}>
        {(p.ingredients || p.desc) && <p class="cfg-desc">{p.ingredients ? p.ingredients.join(', ') : p.desc}</p>}

        {p.sizes && (
          <section class={`g ${showErrors && errors.size ? 'has-err' : ''}`}>
            <div class="g-head">
              <h3>Größe</h3>
              <span class="req">Pflicht</span>
            </div>
            <div class="opts sizes" role="radiogroup" aria-label="Größe">
              {p.sizes.map((s) => {
                const on = cfg.size === s.id;
                return (
                  <button
                    type="button"
                    key={s.id}
                    class={`opt size ${on ? 'on' : ''}`}
                    role="radio"
                    aria-checked={on}
                    onClick={() => setCfg({ ...cfg, size: s.id })}
                  >
                    <span class="lbl">{s.label}</span>
                    <span class="add">{euro(s.price)}</span>
                  </button>
                );
              })}
            </div>
            {err('size')}
          </section>
        )}

        {choiceGroups.map((g) => (
          <section key={g.id} class={`g ${showErrors && errors[g.id] ? 'has-err' : ''}`}>
            {groupHead(g)}
            {renderChoices(g)}
            {err(g.id)}
          </section>
        ))}

        {removable.length > 0 && (
          <section class="g">
            <div class="g-head">
              <h3>Zutaten anpassen</h3>
              <span class="hint">Antippen zum Weglassen</span>
            </div>
            <div class="chips">
              {(p.core ?? []).map((c) => (
                <span class="chip fixed" key={c} title="Hauptzutat">
                  <Icon n="check" size={14} stroke={2.6} /> {c}
                </span>
              ))}
              {removable.map((ing) => {
                const out = cfg.removed.includes(ing);
                return (
                  <button
                    type="button"
                    key={ing}
                    class={`chip ${out ? 'out' : ''}`}
                    aria-pressed={!out}
                    aria-label={out ? `${ing} – wird weggelassen, antippen zum Hinzufügen` : `${ing} – antippen zum Weglassen`}
                    onClick={() => toggleIngredient(ing)}
                  >
                    <Icon n={out ? 'close' : 'check'} size={14} stroke={2.6} /> {out ? `ohne ${ing}` : ing}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {extraGroups.length > 0 && (
          <section class="g extras">
            <div class="g-head">
              <h3>Extras</h3>
              <span class="hint">optional</span>
            </div>
            {extraGroups.map((g) => {
              const n = (cfg.sel[g.id] ?? []).length;
              return (
                <details key={g.id} class="acc" open={openAtStart.has(g.id)}>
                  <summary>
                    <span>{g.title}</span>
                    {n > 0 && <span class="count">{n}</span>}
                    {g.hint && <span class="hint">{g.hint}</span>}
                    <Icon n="chevron" size={18} class="chev" />
                  </summary>
                  {renderChoices(g)}
                </details>
              );
            })}
          </section>
        )}

        {menuGroups.length > 0 && (
          <section class={`g menu-up ${menuOn ? 'is-on' : ''}`}>
            {menuGroups.map((g) => (
              <div key={g.id} class={`menu-g ${showErrors && errors[g.id] ? 'has-err' : ''}`}>
                {g.id === 'menu' ? (
                  <div class="g-head">
                    <h3 class="display menu-title">
                      Mach's <span class="o">zum Menü</span>
                    </h3>
                    <span class="hint">+{euro(g.choices.find((c) => c.id === 'ja')?.price ?? 0)}</span>
                  </div>
                ) : (
                  groupHead(g)
                )}
                {renderChoices(g)}
                {err(g.id)}
              </div>
            ))}
          </section>
        )}

        <section class="g">
          <div class="g-head">
            <h3>
              <label for="cfg-note">Anmerkung für die Küche</label>
            </h3>
            <span class="hint">optional</span>
          </div>
          <textarea
            id="cfg-note"
            class="field"
            rows={2}
            maxLength={200}
            placeholder="z. B. Sauce separat, bitte extra knusprig …"
            value={cfg.note}
            onInput={(e) => setCfg({ ...cfg, note: (e.target as HTMLTextAreaElement).value })}
          />
        </section>

        <details class="acc allergens">
          <summary>
            <Icon n="info" size={18} /> <span>Allergene & Zusatzstoffe</span>
            <Icon n="chevron" size={18} class="chev" />
          </summary>
          <div class="allergen-body">
            {p.note && <p>{p.note}</p>}
            {allergens.length > 0 && (
              <ul>
                {allergens.map(([k, v]) => (
                  <li key={k}>
                    <b>{k}</b> {v}
                  </li>
                ))}
              </ul>
            )}
            {additives.length > 0 && (
              <ul>
                {additives.map(([k, v]) => (
                  <li key={k}>
                    <b>{k}</b> {v}
                  </li>
                ))}
              </ul>
            )}
            {!allergens.length && !additives.length && !p.note && <p>Keine kennzeichnungspflichtigen Allergene oder Zusatzstoffe angegeben.</p>}
            <p class="fine">Extras und Saucen: Kennzeichnung steht direkt bei der jeweiligen Auswahl. {allergenNote}</p>
          </div>
        </details>
      </div>

      <footer class="cfg-foot">
        <Stepper value={qty} onChange={setQty} label="Anzahl" />
        <button type="button" class="btn add-btn" onClick={submit}>
          <span>{editing ? 'Speichern' : 'Hinzufügen'}</span>
          <span class="sum">{euro(total)}</span>
        </button>
      </footer>
    </div>
  );
}
