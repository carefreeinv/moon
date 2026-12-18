import { useMemo, useState } from 'react';
import { MODULES, EXCLUDED, GROUPS } from './modules';
import { totals, unitsNeeded, balance, moduleLoad, RANGE_MODES } from './power';
import {
  Calculator, CalcGrid, CalcPanel, RangeField, KpiGrid, Warnings, SpecTable, Footnote,
} from '../Calculator';
import { fmt } from '../Calculator/format';
import styles from './styles.module.css';

const MODE_LABELS = { low: 'Low end', mid: 'Midpoint', high: 'High end' };

/** "20 kW" or "5–10 kW". */
function kwText(value) {
  return Array.isArray(value) ? `${value[0]}–${value[1]} kW` : `${value} kW`;
}

function drawText(m) {
  if (m.tiers) return m.tiers.map((t) => `${t.label} ${t.kw}`).join(' · ') + ' kW';
  const same = JSON.stringify(m.peakKw) === JSON.stringify(m.standbyKw);
  return same ? kwText(m.peakKw) : `${kwText(m.peakKw)} peak, ${kwText(m.standbyKw)} standby`;
}

function ModuleItem({ module, entry, onToggle, onChange }) {
  const ticked = entry !== undefined;
  return (
    <li className={styles.item}>
      <label className={styles.tick}>
        <input type="checkbox" checked={ticked} onChange={() => onToggle(module.slug)} />
        <span>
          <span className={styles.name}>{module.name}</span>
          {module.dedicated && ' (own array)'}
          <br />
          <span className={styles.draw}>{drawText(module)}</span>
        </span>
      </label>
      {ticked && (
        <span className={styles.extra}>
          {module.tiers && (
            <select
              aria-label={`${module.name} tier`}
              value={entry.tier}
              onChange={(e) => onChange(module.slug, { tier: e.target.value })}
            >
              {module.tiers.map((t) => <option key={t.label} value={t.label}>{t.label}</option>)}
            </select>
          )}
          <input
            type="number"
            min="1"
            max="50"
            aria-label={`${module.name} quantity`}
            value={entry.count}
            onChange={(e) => onChange(module.slug, { count: Math.min(50, Math.max(1, Math.round(Number(e.target.value)) || 1)) })}
          />
        </span>
      )}
    </li>
  );
}

export default function PowerBudgetCalculator() {
  const [picked, setPicked] = useState({});
  const [mode, setMode] = useState('mid');
  const [includeDedicated, setIncludeDedicated] = useState(false);
  const [unitKw, setUnitKw] = useState(350);
  const [marginPct, setMarginPct] = useState(20);
  const [installed, setInstalled] = useState(7);

  const toggle = (slug) =>
    setPicked((prev) => {
      if (prev[slug]) {
        return Object.fromEntries(Object.entries(prev).filter(([key]) => key !== slug));
      }
      const m = MODULES.find((x) => x.slug === slug);
      return { ...prev, [slug]: { count: 1, tier: m.tiers?.[Math.floor((m.tiers.length - 1) / 2)].label } };
    });
  const change = (slug, patch) => setPicked((prev) => ({ ...prev, [slug]: { ...prev[slug], ...patch } }));

  const selection = useMemo(
    () => Object.entries(picked).map(([slug, v]) => ({ slug, count: v.count, tier: v.tier })),
    [picked],
  );
  const sum = useMemo(
    () => totals(selection, { includeDedicated, mode, modules: MODULES }),
    [selection, includeDedicated, mode],
  );
  const need = unitsNeeded(sum.peakKw, unitKw, marginPct);
  const bal = balance(sum.peakKw, installed, unitKw, marginPct);
  const short = bal.surplusKw < 0;
  const hasRange = sum.peakRange[0] !== sum.peakRange[1];

  const warnings = [];
  if (short) {
    warnings.push(
      `${installed} Starpower unit${installed === 1 ? '' : 's'} at ${unitKw} kW give ${fmt(bal.capacityKw, 0)} kW against ${fmt(bal.requiredKw, 0)} kW needed with the margin: short by ${fmt(-bal.surplusKw, 0)} kW. Add units or lower the load.`,
    );
  }

  const rows = MODULES.filter((m) => picked[m.slug]).map((m) => {
    const { count, tier } = picked[m.slug];
    const load = moduleLoad(m, { mode, tier });
    return {
      key: m.slug,
      name: m.tiers ? `${m.name} (${tier})` : m.name,
      count,
      peak: load.peakKw * count,
      standby: load.standbyKw * count,
      separate: m.dedicated && !includeDedicated,
    };
  });

  const excludedByReason = [...EXCLUDED.reduce((map, e) => {
    const name = e.slug.charAt(0).toUpperCase() + e.slug.slice(1);
    map.set(e.reason, [...(map.get(e.reason) ?? []), name]);
    return map;
  }, new Map())];

  return (
    <Calculator
      title="Base Power Budget"
      lead="Tick the modules in your base to see the peak and standby power they draw and how many Starpower units that takes. Figures come from each module page."
    >
      <CalcGrid>
        <CalcPanel title="Starpower supply">
          <RangeField label="Output per unit (kW, estimate)" min={200} max={500} step={10} value={unitKw} onChange={setUnitKw} unit=" kW" />
          <RangeField label="Margin on peak (%)" min={0} max={50} step={5} value={marginPct} onChange={setMarginPct} unit="%" />
          <RangeField label="Units installed" min={1} max={20} value={installed} onChange={setInstalled} />
        </CalcPanel>

        <CalcPanel title="Reading the figures">
          <fieldset className={styles.options}>
            <legend>Where a page gives a range, use its</legend>
            <div className={styles.choices}>
              {RANGE_MODES.map((m) => (
                <label key={m} className={styles.choice}>
                  <input type="radio" name="range-mode" checked={mode === m} onChange={() => setMode(m)} />
                  {MODE_LABELS[m]}
                </label>
              ))}
            </div>
          </fieldset>
          <label className={styles.choice}>
            <input type="checkbox" checked={includeDedicated} onChange={(e) => setIncludeDedicated(e.target.checked)} />
            Count loads on their own array
          </label>
          <p className={styles.hint}>
            Starcannon and Starvault run from dedicated arrays, so they are kept out of the base total unless you count them.
          </p>
        </CalcPanel>
      </CalcGrid>

      <div className={styles.groups}>
        {GROUPS.map((group) => (
          <fieldset key={group} className={styles.group}>
            <legend>{group}</legend>
            <ul className={styles.list}>
              {MODULES.filter((m) => m.group === group).map((m) => (
                <ModuleItem key={m.slug} module={m} entry={picked[m.slug]} onToggle={toggle} onChange={change} />
              ))}
            </ul>
          </fieldset>
        ))}
      </div>

      <KpiGrid
        items={[
          { title: 'Total peak', value: `${fmt(sum.peakKw, 0)} kW` },
          { title: 'Total standby', value: `${fmt(sum.standbyKw, 0)} kW` },
          ...(hasRange
            ? [{ title: 'Peak range', value: `${fmt(sum.peakRange[0], 0)}–${fmt(sum.peakRange[1], 0)} kW` }]
            : []),
          { title: 'Units needed', value: `${need.units} at ${fmt(unitKw, 0)} kW` },
          { title: 'Needed with margin', value: `${fmt(need.requiredKw, 0)} kW` },
          {
            title: short ? 'Shortfall' : 'Surplus',
            value: `${fmt(Math.abs(bal.surplusKw), 0)} kW`,
            warn: short,
          },
          ...(sum.separateKw > 0
            ? [{ title: 'On own arrays', value: `${fmt(sum.separateKw, 0)} kW` }]
            : []),
        ]}
      />

      <Warnings items={warnings} />

      {rows.length > 0 && (
        <SpecTable
          title="Selected modules"
          columns={[
            { key: 'name', label: 'Module' },
            { key: 'count', label: 'Qty' },
            { key: 'peak', label: 'Peak (kW)', format: (v, r) => (r.separate ? 'own array' : fmt(v, 0)) },
            { key: 'standby', label: 'Standby (kW)', format: (v, r) => (r.separate ? 'own array' : fmt(v, 0)) },
          ]}
          rows={rows}
        />
      )}

      <Footnote>
        Planning estimate. Each Starpower unit&apos;s output is an estimate (200–500 kW in full sun at the rim) and
        the units needed are rounded up from the peak plus the margin. Storage and the lunar night are not modelled.
        Standby is the idle draw where a page gives one, otherwise the same as peak.
        {excludedByReason.map(([reason, names]) => ` ${reason}: ${names.join(', ')}.`)}
      </Footnote>
    </Calculator>
  );
}
