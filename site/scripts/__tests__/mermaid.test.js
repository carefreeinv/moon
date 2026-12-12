// A broken ```mermaid block does not fail the build: diagrams are drawn in the
// browser, so parse every one here.
import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import mermaid from 'mermaid';

const DOCS = path.resolve(__dirname, '../../docs');

function docFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return docFiles(p);
    return /\.mdx?$/.test(e.name) ? [p] : [];
  });
}

const diagrams = docFiles(DOCS).flatMap((file) =>
  [...fs.readFileSync(file, 'utf8').matchAll(/^```mermaid\n([\s\S]*?)^```/gm)].map((m, i) => ({
    name: `${path.relative(DOCS, file)} #${i + 1}`,
    source: m[1],
  })),
);

describe('mermaid diagrams', () => {
  it('finds the diagrams', () => {
    expect(diagrams.length).toBeGreaterThanOrEqual(50);
  });

  it('leaves no box drawings in text blocks', () => {
    const drawings = docFiles(DOCS).flatMap((file) =>
      [...fs.readFileSync(file, 'utf8').matchAll(/^[ \t]*```(\S*)\n([\s\S]*?)^[ \t]*```/gm)]
        .filter(([, lang, body]) => lang !== 'mermaid' && /[─│┌┐└┘├┤╔║╚╱╲]/.test(body))
        .map(() => path.relative(DOCS, file)),
    );
    expect(drawings).toEqual([]);
  });

  it.each(diagrams)('$name parses', async ({ source }) => {
    await expect(mermaid.parse(source)).resolves.toBeTruthy();
  });
});

describe('patent-style figures', () => {
  const { build, OUT } = require('../build-figures');
  const svgs = Object.entries(build());

  it.each(svgs)('%s is committed, up to date and used by a page', (name, svg) => {
    expect(fs.readFileSync(path.join(OUT, `${name}.svg`), 'utf8')).toBe(svg);
    const used = docFiles(DOCS).some((f) => fs.readFileSync(f, 'utf8').includes(`/img/figures/${name}.svg`));
    expect(used).toBe(true);
  });
});

describe('figure dimensions', () => {
  const dims = require('../figure-dims');
  const modelled = Object.entries(dims).filter(([, d]) => d.model);

  it.each(modelled)('%s matches its 3D model', (_, { value, model: [file, constant] }) => {
    const src = fs.readFileSync(path.resolve(__dirname, `../../static/models/${file}.jscad.js`), 'utf8');
    const match = src.match(new RegExp(`^const ${constant}\\s*=\\s*([0-9.]+)\\s*\\*\\s*(?:S|SCALE)\\b`, 'm'));
    expect(Number(match?.[1])).toBe(value);
  });
});
