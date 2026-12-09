import { describe, it, expect } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import manifest from '../../../../data/modules';
import ModuleCatalogueGrid from '../index';

describe('ModuleCatalogueGrid', () => {
  it('shows one tile per module in the manifest', () => {
    const { container } = render(<ModuleCatalogueGrid />);
    expect(container.querySelectorAll('a')).toHaveLength(manifest.modules.length);
  });

  it('links each tile to its page', () => {
    const { container } = render(<ModuleCatalogueGrid />);
    const hrefs = [...container.querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('/docs/modules/starhome');
    expect(hrefs).toContain('/docs/starboost');
  });

  it('falls back from render to thumbnail to placeholder', () => {
    const { container } = render(<ModuleCatalogueGrid />);
    const tile = container.querySelector('a[href="/docs/modules/starhome"]');
    let img = tile.querySelector('img');
    expect(img.getAttribute('src')).toBe('/moon/img/grok-renders/starhome.jpg');
    fireEvent.error(img);
    img = tile.querySelector('img');
    expect(img.getAttribute('src')).toBe('/moon/img/thumbnails/starhome.svg');
    fireEvent.error(img);
    expect(tile.querySelector('img')).toBeNull();
    expect(tile.textContent).toContain('home');
  });
});
