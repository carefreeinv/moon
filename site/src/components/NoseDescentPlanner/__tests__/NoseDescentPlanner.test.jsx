import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import NoseDescentPlanner from '../index';

const slider = (name) => screen.getByLabelText(name, { exact: false });

describe('NoseDescentPlanner', () => {
  it('default profile shows a soft touchdown and no warnings', () => {
    render(<NoseDescentPlanner />);
    expect(screen.getByText('Touchdown speed').nextSibling).toHaveTextContent('0.5 m/s');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('shows the hover altitude actually used when it is held below the flip', () => {
    render(<NoseDescentPlanner />);
    fireEvent.change(slider('Flip transition altitude'), { target: { value: '0.4' } });
    fireEvent.change(slider('Hover gate altitude'), { target: { value: '2' } });
    expect(screen.getByText(/0\.35 km \(held below flip transition\)/)).toBeInTheDocument();
  });

  it('warns when the braking delta-v is too small', () => {
    render(<NoseDescentPlanner />);
    fireEvent.change(slider('Terminal braking'), { target: { value: '300' } });
    expect(screen.getByRole('alert')).toHaveTextContent(/Touchdown at .* m\/s/);
  });
});
