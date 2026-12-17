import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import PowerBudgetCalculator from '../index';

const kpi = (title) => screen.getByText(title).nextSibling;
const tick = (name) => fireEvent.click(screen.getByRole('checkbox', { name: new RegExp(`^${name}`) }));
const slider = (name) => screen.getByLabelText(name, { exact: false });

describe('PowerBudgetCalculator', () => {
  it('starts empty with no warning', () => {
    render(<PowerBudgetCalculator />);
    expect(kpi('Total peak')).toHaveTextContent('0 kW');
    expect(kpi('Units needed')).toHaveTextContent('0 at 350 kW');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('ticking modules changes peak, standby, units needed and surplus', () => {
    render(<PowerBudgetCalculator />);
    tick('Starcafe');
    expect(kpi('Total peak')).toHaveTextContent('20 kW');
    expect(kpi('Total standby')).toHaveTextContent('8 kW');
    tick('Starox');
    expect(kpi('Total peak')).toHaveTextContent('170 kW');
    expect(kpi('Total standby')).toHaveTextContent('158 kW');
    expect(kpi('Units needed')).toHaveTextContent('1 at 350 kW');
    expect(kpi('Needed with margin')).toHaveTextContent('204 kW');
    expect(kpi('Surplus')).toHaveTextContent('2246 kW');
  });

  it('scales by quantity and unticking removes the load', () => {
    render(<PowerBudgetCalculator />);
    tick('Starox');
    fireEvent.change(screen.getByLabelText('Starox quantity'), { target: { value: '3' } });
    expect(kpi('Total peak')).toHaveTextContent('450 kW');
    tick('Starox');
    expect(kpi('Total peak')).toHaveTextContent('0 kW');
  });

  it('reads ranges at the chosen end and shows the band', () => {
    render(<PowerBudgetCalculator />);
    tick('Starforge');
    expect(kpi('Total peak')).toHaveTextContent('350 kW');
    expect(kpi('Peak range')).toHaveTextContent('200–500 kW');
    fireEvent.click(screen.getByLabelText('High end'));
    expect(kpi('Total peak')).toHaveTextContent('500 kW');
  });

  it('uses the tier chosen for Starmom', () => {
    render(<PowerBudgetCalculator />);
    tick('Starmom');
    expect(kpi('Total peak')).toHaveTextContent('8 kW');
    fireEvent.change(screen.getByLabelText('Starmom tier'), { target: { value: 'N' } });
    expect(kpi('Total peak')).toHaveTextContent('35 kW');
  });

  it('keeps a dedicated-array load out until the toggle counts it', () => {
    render(<PowerBudgetCalculator />);
    tick('Starcannon');
    expect(kpi('Total peak')).toHaveTextContent('0 kW');
    expect(kpi('On own arrays')).toHaveTextContent('500 kW');
    fireEvent.click(screen.getByLabelText('Count loads on their own array'));
    expect(kpi('Total peak')).toHaveTextContent('500 kW');
    expect(screen.queryByText('On own arrays')).toBeNull();
  });

  it('warns of a shortfall when the installed units cannot carry the load', () => {
    render(<PowerBudgetCalculator />);
    tick('Starlox');
    tick('Starmethane');
    fireEvent.change(slider('Units installed'), { target: { value: '1' } });
    expect(kpi('Shortfall')).toHaveTextContent('490 kW');
    expect(screen.getByRole('alert')).toHaveTextContent(/short by 490 kW/);
  });

  it('lists the modules left out and why', () => {
    render(<PowerBudgetCalculator />);
    expect(screen.getByText(/The page gives no power figure: .*Stardig/)).toBeInTheDocument();
  });

  it('has a keyboard-operable checkbox for every included module', () => {
    render(<PowerBudgetCalculator />);
    expect(screen.getAllByRole('checkbox').length).toBe(34 + 1);
  });
});
