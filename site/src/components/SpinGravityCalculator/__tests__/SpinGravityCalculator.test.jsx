import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import SpinGravityCalculator from '../index';

const slider = (name) => screen.getByLabelText(name, { exact: false });
const kpi = (title) => screen.getByText(title).nextSibling;

describe('SpinGravityCalculator', () => {
  it('defaults reproduce the page figures', () => {
    render(<SpinGravityCalculator />);
    expect(kpi('Centripetal acceleration')).toHaveTextContent('8.25 m/s²');
    expect(kpi('Coriolis acceleration')).toHaveTextContent('0.84 m/s²');
    expect(kpi('Resultant gravity')).toHaveTextContent('8.40 m/s² (0.86 g)');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('RPM for 1 g follows the radius', () => {
    render(<SpinGravityCalculator />);
    expect(kpi('RPM for 1 g')).toHaveTextContent('4.33 RPM');
    fireEvent.change(slider('Arm radius'), { target: { value: '100' } });
    expect(kpi('RPM for 1 g')).toHaveTextContent('2.97 RPM');
  });

  it('a preset restores its radius and rate', () => {
    render(<SpinGravityCalculator />);
    fireEvent.change(slider('Rotation rate'), { target: { value: '6' } });
    expect(kpi('Centripetal acceleration')).not.toHaveTextContent('8.25');
    expect(screen.getByRole('alert')).toHaveTextContent(/above the 4 RPM/);
    fireEvent.click(screen.getByRole('button', { name: /Starcarousel/ }));
    expect(kpi('Centripetal acceleration')).toHaveTextContent('8.25 m/s²');
    expect(screen.getByRole('button', { name: /Starcarousel/ })).toHaveAttribute('aria-pressed', 'true');
  });
});
