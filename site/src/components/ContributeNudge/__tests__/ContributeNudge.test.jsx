import fs from 'fs';
import path from 'path';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import ContributeNudge from '..';
import { COPY } from '@site/src/contribute';

afterEach(cleanup);

describe('ContributeNudge', () => {
  it('renders one labelled aside with a safe new-tab link to the href', () => {
    const { container, getByRole } = render(<ContributeNudge href="https://example.test/e" />);
    expect(container.querySelectorAll('aside[aria-label="Contribute"]').length).toBe(1);
    const link = getByRole('link', { name: 'Contribute!' });
    expect(link.getAttribute('href')).toBe('https://example.test/e');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it.each(COPY.map((v, i) => [i, v]))('variant %i shows its wording', (i, [before, label, after]) => {
    const { container, getByRole } = render(<ContributeNudge href="#" variant={i} />);
    expect(getByRole('link').textContent).toBe(label);
    expect(container.textContent).toBe(before + label + after);
  });

  it('falls back to the first variant for an unknown index', () => {
    const { getByRole } = render(<ContributeNudge href="#" variant={99} />);
    expect(getByRole('link').textContent).toBe(COPY[0][1]);
  });

  it('stylesheet uses no colour literals', () => {
    const css = fs.readFileSync(path.join(__dirname, '../styles.module.css'), 'utf8');
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
  });
});
