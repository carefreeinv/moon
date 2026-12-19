import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, vi } from 'vitest';
import { act, render, fireEvent } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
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

  it('requests the committed render first for every module that has one', () => {
    const rendersDir = path.resolve(__dirname, '../../../../static/img/grok-renders');
    const withRender = manifest.modules.filter((m) => fs.existsSync(path.join(rendersDir, `${m.id}.jpg`)));
    expect(withRender.length).toBeGreaterThan(0);
    const { container } = render(<ModuleCatalogueGrid />);
    const firstSrc = new Map(
      [...container.querySelectorAll('a')].map((a) => [a.getAttribute('href'), a.querySelector('img')?.getAttribute('src')]),
    );
    for (const m of withRender) {
      const tile = [...container.querySelectorAll('a')].find((a) => a.querySelector('img')?.getAttribute('src') === `/moon/img/grok-renders/${m.id}.jpg`);
      expect(tile, `${m.id} tile requests its render first`).toBeTruthy();
    }
    expect(firstSrc.size).toBe(manifest.modules.length);
  });

  it('moves past a render that failed before the page hydrated', async () => {
    const container = document.createElement('div');
    container.innerHTML = renderToString(<ModuleCatalogueGrid />);
    document.body.appendChild(container);
    // What a browser reports for an image whose request already failed.
    const complete = vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
    let root;
    await act(async () => { root = hydrateRoot(container, <ModuleCatalogueGrid />); });
    const img = container.querySelector('a[href="/docs/modules/starhome"] img');
    expect(img.getAttribute('src')).toBe('/moon/img/thumbnails/starhome.svg');
    act(() => root.unmount());
    container.remove();
    complete.mockRestore();
  });
});
