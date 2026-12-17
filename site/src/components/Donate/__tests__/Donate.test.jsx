import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import DonateCta, { DonateButton } from '..';
import { DONATE_URL, COPY } from '@site/src/donate';

afterEach(cleanup);

describe('Donate components', () => {
  it('the button links to the shared URL in a new tab, safely', () => {
    const { getByRole } = render(<DonateButton />);
    const link = getByRole('link', { name: 'Donate' });
    expect(link.getAttribute('href')).toBe(DONATE_URL);
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('the call shows its line and a Donate button', () => {
    const { getByText, getByRole } = render(<DonateCta line="Help us." />);
    expect(getByText('Help us.')).toBeTruthy();
    expect(getByRole('link', { name: 'Donate' }).getAttribute('href')).toBe(DONATE_URL);
  });

  it('the call defaults to the page line', () => {
    const { getByText } = render(<DonateCta compact />);
    expect(getByText(COPY.page)).toBeTruthy();
  });
});
