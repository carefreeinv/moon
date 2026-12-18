import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import MassDriverCalculator from '../index';

const slider = (name) => screen.getByLabelText(name, { exact: false });
const kpi = (title) => screen.getByText(title).nextSibling;

describe('MassDriverCalculator', () => {
  it('defaults reproduce the page throughput table', () => {
    render(<MassDriverCalculator />);
    expect(kpi('Recharge time')).toHaveTextContent('51 min');
    expect(kpi('Shots per day')).toHaveTextContent('28');
    expect(kpi('Water per day')).toHaveTextContent('28 t');
    expect(kpi('Water per year')).toHaveTextContent('10,220 t');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('halving the power doubles the charge time', () => {
    render(<MassDriverCalculator />);
    fireEvent.change(slider('Array power'), { target: { value: '250' } });
    expect(kpi('Recharge time')).toHaveTextContent('102 min');
  });

  it('warns when the stress margin is low', () => {
    render(<MassDriverCalculator />);
    fireEvent.change(slider('Track length'), { target: { value: '500' } });
    expect(screen.getByRole('alert')).toHaveTextContent(/below ice failure/);
  });
});
