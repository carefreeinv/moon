import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

const DOCS = path.resolve(__dirname, '../../docs');

function mdxFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) return mdxFiles(p);
    return d.name.endsWith('.mdx') ? [p] : [];
  });
}

const pages = mdxFiles(DOCS)
  .map((file) => ({ name: path.relative(DOCS, file), text: fs.readFileSync(file, 'utf8') }))
  .filter((p) => p.text.includes('<JscadViewer'));

// Lines between the "# Title" line and the viewer, blanks dropped.
function beforeViewer(text) {
  const lines = text.split('\n');
  const title = lines.findIndex((l) => /^# /.test(l));
  const viewer = lines.findIndex((l) => l.startsWith('<JscadViewer'));
  return { title, viewer, between: lines.slice(title + 1, viewer).filter((l) => l.trim() !== '') };
}

describe('viewer placement', () => {
  it('finds every page that mounts a viewer', () => {
    expect(pages).toHaveLength(58);
  });

  it.each(pages.map((p) => [p.name, p.text]))(
    '%s puts the viewer directly under the title and class line',
    (name, text) => {
      const { title, viewer, between } = beforeViewer(text);
      expect(title, `${name}: no title`).toBeGreaterThanOrEqual(0);
      expect(viewer, `${name}: no viewer`).toBeGreaterThan(title);
      expect(text.split('<JscadViewer').length - 1, `${name}: one viewer`).toBe(1);
      expect(between, `${name}: only class line, heading and hint before the viewer`).toHaveLength(3);
      expect(between[0], `${name}: class line first`).toMatch(/^\*\*/);
      expect(between[1], `${name}: 3D model heading second`).toBe('## 3D model');
      expect(between[2], `${name}: hint line third`).not.toMatch(/^(#|---|```)/);
    },
  );
});
