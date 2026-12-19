import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import Figure from '../index';

describe('Figure', () => {
  it('reserves its box, loads eagerly and keeps a caption', () => {
    render(<Figure name="starhospital-floors" alt="Deck plans" width={720} height={1524} />);
    const img = screen.getByRole('img', { name: 'Deck plans' });
    expect(img.getAttribute('src')).toBe('/moon/img/figures/starhospital-floors.svg');
    expect(img.getAttribute('width')).toBe('720');
    expect(img.getAttribute('height')).toBe('1524');
    expect(img.getAttribute('loading')).toBe('eager');
    expect(img.style.aspectRatio).toBe('720 / 1524');
    expect(screen.getByText('Deck plans', { selector: 'figcaption' })).toBeTruthy();
  });
});
