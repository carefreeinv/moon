import { useMemo, useState } from 'react';
import {
  o2PerDay, unitsNeeded, waterAndHydrogen, powerKw, bufferKg, STAROX_KG_PER_DAY,
} from './oxygen';
import {
  Calculator, CalcGrid, CalcPanel, RangeField, KpiGrid, Warnings, SpecTable, Footnote,
} from '../Calculator';
import { fmt } from '../Calculator/format';

export default function OxygenSupplyCalculator() {
  const [crew, setCrew] = useState(8);
  const [evasPerWeek, setEvasPerWeek] = useState(4);
  const [bufferDays, setBufferDays] = useState(30);
  const [units, setUnits] = useState(1);

  const r = useMemo(() => {
    const demand = o2PerDay({ crew, evasPerWeek });
    const capacity = units * STAROX_KG_PER_DAY;
    const chem = waterAndHydrogen(demand.total);
    return {
      demand,
      capacity,
      share: demand.total / capacity,
      needed: unitsNeeded(demand.total),
      ...chem,
      power: powerKw(demand.total),
      buffer: bufferKg(bufferDays, demand.total),
    };
  }, [crew, evasPerWeek, bufferDays, units]);

  const over = r.demand.total > r.capacity;
  const warnings = over
    ? [`Demand of ${fmt(r.demand.total, 1)} kg/day exceeds the ${fmt(r.capacity, 0)} kg/day of ${units} Starox unit${units > 1 ? 's' : ''}; at least ${r.needed} are needed.`]
    : [];

  return (
    <Calculator
      title="Oxygen Supply Calculator"
      lead="Set the crew, the EVA rate and the buffer to see the oxygen the base needs, how much of a Starox that is, and the water, hydrogen, power and stored oxygen that go with it."
    >
      <CalcGrid>
        <CalcPanel title="Base demand">
          <RangeField label="Crew (people)" min={1} max={100} value={crew} onChange={setCrew} />
          <RangeField label="EVA suit recharges per week" min={0} max={40} value={evasPerWeek} onChange={setEvasPerWeek} />
        </CalcPanel>
        <CalcPanel title="Supply">
          <RangeField label="Starox units" min={1} max={4} value={units} onChange={setUnits} />
          <RangeField label="Buffer (days)" min={1} max={90} value={bufferDays} onChange={setBufferDays} unit=" days" />
        </CalcPanel>
      </CalcGrid>

      <KpiGrid
        items={[
          { title: 'Oxygen demand', value: `${fmt(r.demand.total, 2)} kg/day` },
          { title: 'Share of Starox capacity', value: `${fmt(r.share * 100, 1)}%`, warn: over },
          { title: 'Starox units needed', value: String(r.needed) },
          { title: 'Water consumed', value: `${fmt(r.water, 2)} kg/day` },
          { title: 'Hydrogen produced', value: `${fmt(r.hydrogen, 2)} kg/day` },
          { title: 'Electrical power', value: `${fmt(r.power, 1)} kWe` },
          { title: 'Buffer mass', value: `${fmt(r.buffer, 0)} kg` },
        ]}
      />

      <Warnings items={warnings} />

      <SpecTable
        title="Oxygen demand breakdown"
        columns={[
          { key: 'label', label: 'Source' },
          { key: 'kg', label: 'O\u2082 (kg/day)', format: (v) => fmt(v, 2) },
        ]}
        rows={[
          { key: 'breathing', label: 'Breathing air makeup', kg: r.demand.breathing },
          { key: 'eva', label: 'EVA suit recharges', kg: r.demand.eva },
          { key: 'total', label: 'Total', kg: r.demand.total },
        ]}
      />

      <Footnote>
        From the Starox page: 0.9 kg O&#8322; per person per day, 0.55 kg per suit recharge, 60 kg/day
        and 20 kWe per unit. The EVA rate is an editable assumption, not a published figure. Water and
        hydrogen come from 2 H&#8322;O &rarr; 2 H&#8322; + O&#8322; (1.126 kg water and 0.126 kg
        hydrogen per kg of oxygen). Power is scaled in proportion to oxygen output from the page&apos;s
        rated figure. Airlock and leakage losses, fuel-cell and industrial
        oxidant demand are not included.
      </Footnote>
    </Calculator>
  );
}
