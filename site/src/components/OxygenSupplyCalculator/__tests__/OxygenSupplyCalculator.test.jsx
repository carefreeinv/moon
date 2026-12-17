import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import OxygenSupplyCalculator from '../index';

const slider = (name) => screen.getByLabelText(name, { exact: false });
const kpi = (title) => screen.getByText(title).nextSibling;

describe('OxygenSupplyCalculator', () => {
  it('default crew of 8 needs well under one unit and a 30-day buffer', () => {
    render(<OxygenSupplyCalculator />);
    expect(kpi('Oxygen demand')).toHaveTextContent('7.01 kg/day');
    expect(kpi('Share of Starox capacity')).toHaveTextContent('11.7%');
    expect(kpi('Starox units needed')).toHaveTextContent('1');
    expect(kpi('Buffer mass')).toHaveTextContent('210 kg');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('shows a second unit needed and a warning past about 70 crew', () => {
    render(<OxygenSupplyCalculator />);
    fireEvent.change(slider('Crew'), { target: { value: '72' } });
    expect(kpi('Starox units needed')).toHaveTextContent('2');
    expect(screen.getByRole('alert')).toHaveTextContent(/exceeds/);
  });

  it('a second unit clears the warning', () => {
    render(<OxygenSupplyCalculator />);
    fireEvent.change(slider('Crew'), { target: { value: '72' } });
    fireEvent.change(slider('Starox units'), { target: { value: '2' } });
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
