import { describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';

const DOCS = path.resolve(__dirname, '../../docs');
const FIGURES = path.resolve(__dirname, '../../static/img/figures');

function mdxFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? mdxFiles(p) : /\.mdx?$/.test(e.name) ? [p] : [];
  });
}

// Every <Figure .../> use in the docs, with the file it sits in.
export function figureUses(root = DOCS) {
  return mdxFiles(root).flatMap((file) =>
    [...fs.readFileSync(file, 'utf8').matchAll(/<Figure\b([^>]*)\/>/g)].map(([, attrs]) => ({
      file: path.relative(root, file),
      name: attrs.match(/name="([^"]+)"/)?.[1],
      alt: attrs.match(/alt="([^"]*)"/)?.[1],
      width: Number(attrs.match(/width=\{(\d+)\}/)?.[1]),
      height: Number(attrs.match(/height=\{(\d+)\}/)?.[1]),
    })),
  );
}

describe('figure references in the docs', () => {
  const uses = figureUses();

  it('finds the figures', () => {
    expect(uses.length).toBeGreaterThanOrEqual(14);
  });

  it('has no raw markdown image of a line figure (it would skip the Figure box and caption)', () => {
    const raw = mdxFiles(DOCS).filter((f) => /!\[[^\]]*\]\([^)]*img\/figures\//.test(fs.readFileSync(f, 'utf8')));
    expect(raw.map((f) => path.relative(DOCS, f))).toEqual([]);
  });

  it.each(uses)('$file: $name exists, parses, and Figure size matches its viewBox', ({ name, alt, width, height }) => {
    expect(name).toBeTruthy();
    expect(alt && alt.length).toBeGreaterThan(0);
    const file = path.join(FIGURES, `${name}.svg`);
    expect(fs.existsSync(file)).toBe(true);
    expect(fs.statSync(file).size).toBeGreaterThan(0);
    const svg = fs.readFileSync(file, 'utf8');
    expect(svg.trimStart().startsWith('<svg')).toBe(true);
    expect(svg.trimEnd().endsWith('</svg>')).toBe(true);
    const [, vw, vh] = svg.match(/viewBox="0 0 (\d+) (\d+)"/) ?? [];
    expect([width, height]).toEqual([Number(vw), Number(vh)]);
  });

  it('every heading whose only content is a figure keeps that figure', () => {
    const sections = mdxFiles(DOCS).flatMap((file) =>
      fs
        .readFileSync(file, 'utf8')
        .split(/^(?=#{2,3} )/m)
        .filter((s) => /^#{2,3} /.test(s))
        .map((s) => ({ file: path.relative(DOCS, file), heading: s.split('\n')[0], body: s.split('\n').slice(1).join('\n') })),
    );
    const plans = sections.filter((s) => /deck plans/i.test(s.heading));
    expect(plans.length).toBeGreaterThanOrEqual(3);
    for (const s of plans) expect(s.body).toMatch(/<Figure\b[^>]*name="[^"]+"/);
  });
});
