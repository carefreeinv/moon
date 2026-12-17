import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Calculator, CalcGrid, CalcPanel, RangeField, KpiGrid, Warnings, GraphPanel, SpecTable, Footnote } from '../index';
import { fmt } from '../format';

describe('fmt', () => {
  it('fixes the number of decimals', () => {
    expect(fmt(3.14159, 1)).toBe('3.1');
    expect(fmt('2', 0)).toBe('2');
    expect(fmt(1.005, 2)).toBe('1.00');
    expect(fmt(7)).toBe('7.00');
  });
});

describe('Calculator frame', () => {
  it('has a title, an optional lead and its children', () => {
    render(
      <Calculator title="Spin" lead="Pick a radius.">
        <p>inside</p>
      </Calculator>,
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Spin' })).toBeInTheDocument();
    expect(screen.getByText('Pick a radius.')).toBeInTheDocument();
    expect(screen.getByText('inside')).toBeInTheDocument();
  });

  it('leaves the lead out when there is none', () => {
    const { container } = render(<Calculator title="Spin" />);
    expect(container.querySelectorAll('p')).toHaveLength(0);
  });

  it('groups fields under a titled panel in a grid', () => {
    render(
      <CalcGrid>
        <CalcPanel title="Inputs">
          <p>field</p>
        </CalcPanel>
      </CalcGrid>,
    );
    expect(screen.getByRole('heading', { level: 3, name: 'Inputs' })).toBeInTheDocument();
  });
});

describe('RangeField', () => {
  const setup = (props = {}) => {
    const onChange = vi.fn();
    render(<RangeField label="Radius (m)" min={10} max={100} step={5} value={40} onChange={onChange} unit=" m" {...props} />);
    return { onChange, input: screen.getByLabelText('Radius', { exact: false }) };
  };

  it('is a real range input found by its label', () => {
    const { input } = setup();
    expect(input.tagName).toBe('INPUT');
    expect(input).toHaveAttribute('type', 'range');
    expect(input).toHaveAttribute('min', '10');
    expect(input).toHaveAttribute('max', '100');
    expect(input).toHaveAttribute('step', '5');
    expect(input).toHaveValue('40');
  });

  it('shows the value with its unit beside the slider and as aria-valuetext', () => {
    const { input } = setup();
    expect(screen.getByText('40 m')).toBeInTheDocument();
    expect(input).toHaveAttribute('aria-valuetext', '40 m');
  });

  it('shows a corrected figure and a note instead when it is given', () => {
    const { input } = setup({ shown: 35.25, digits: 1, note: 'held below the release' });
    expect(screen.getByText('35.3 m (held below the release)')).toBeInTheDocument();
    expect(input).toHaveAttribute('aria-valuetext', '35.3 m (held below the release)');
  });

  it('reports a change as a number', () => {
    const { input, onChange } = setup();
    fireEvent.change(input, { target: { value: '55' } });
    expect(onChange).toHaveBeenCalledWith(55);
  });

  it('is reachable and operable by keyboard: a native, enabled range input in the tab order', () => {
    const { input } = setup();
    input.focus();
    expect(document.activeElement).toBe(input);
    expect(input).not.toBeDisabled();
    expect(input.tabIndex).toBeGreaterThanOrEqual(0);
  });
});

describe('KpiGrid and Warnings', () => {
  it('shows each tile as a title followed by its value', () => {
    render(<KpiGrid items={[{ title: 'Touchdown speed', value: '0.5 m/s' }, { title: 'Mass', value: '12 t', warn: true }]} />);
    expect(screen.getByText('Touchdown speed').nextSibling).toHaveTextContent('0.5 m/s');
    expect(screen.getByText('Mass').closest('article').className).toContain('warn');
    expect(screen.getByText('Touchdown speed').closest('article').className).not.toContain('warn');
  });

  it('announces warnings, and shows nothing when there are none', () => {
    const { rerender } = render(<Warnings items={['Too fast']} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Too fast');
    rerender(<Warnings items={[]} />);
    expect(screen.queryByRole('alert')).toBeNull();
  });
});

describe('SpecTable, GraphPanel and Footnote', () => {
  it('renders a titled table, formatting cells where asked', () => {
    render(
      <SpecTable
        title="Phases"
        columns={[{ key: 'name', label: 'Phase' }, { key: 'dv', label: 'Delta-v (m/s)', format: (v) => fmt(v, 1) }]}
        rows={[{ key: 'a', name: 'Retro', dv: 1000 }, { key: 'b', name: 'Flip', dv: 125.04 }]}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Phases' })).toBeInTheDocument();
    expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).toEqual(['Phase', 'Delta-v (m/s)']);
    expect(screen.getAllByRole('row')).toHaveLength(3);
    expect(screen.getByText('1000.0')).toBeInTheDocument();
    expect(screen.getByText('125.0')).toBeInTheDocument();
  });

  it('wraps a graph in a titled panel and prints the footnote', () => {
    render(
      <>
        <GraphPanel title="Profile">
          <svg role="img" aria-label="graph" />
        </GraphPanel>
        <Footnote>Ideal rocket equation.</Footnote>
      </>,
    );
    expect(screen.getByRole('heading', { name: 'Profile' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'graph' })).toBeInTheDocument();
    expect(screen.getByText('Ideal rocket equation.')).toBeInTheDocument();
  });
});
