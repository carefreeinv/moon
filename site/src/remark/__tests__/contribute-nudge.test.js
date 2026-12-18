import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { describe, expect, it } from 'vitest';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkMdx from 'remark-mdx';
import remarkFrontmatter from 'remark-frontmatter';
import contributeNudge, { docPathOf } from '../contribute-nudge';
import { editUrl, placementIndex, variantIndex } from '@site/src/contribute';

const docs = path.join(__dirname, '../../../docs');

// Docusaurus parses the front matter itself and gives it to plugins as
// `file.data.frontMatter`, so the helper does the same.
async function run(source, filePath, frontMatter = {}) {
  const processor = unified().use(remarkParse).use(remarkFrontmatter).use(remarkMdx).use(contributeNudge);
  const tree = processor.parse({ value: source, path: filePath });
  await processor.run(tree, { value: source, path: filePath, data: { frontMatter } });
  return tree;
}

const nudges = (tree) => tree.children.filter((n) => n.name === 'ContributeNudge');
const hrefOf = (n) => n.attributes.find((a) => a.name === 'href').value;

describe('contribute-nudge remark plugin', () => {
  const fake = path.join(docs, 'modules', 'fake.mdx');
  const body = '# T\n\n## A\n\ntext\n\n## B\n\ntext\n\n## C\n\ntext\n\n## D\n\ntext\n';

  it('inserts exactly one nudge, between two sections, with the page edit URL', async () => {
    const tree = await run(body, fake);
    const found = nudges(tree);
    expect(found.length).toBe(1);
    expect(hrefOf(found[0])).toBe(editUrl('modules/fake.mdx'));
    const at = tree.children.indexOf(found[0]);
    expect(tree.children[at + 1].type).toBe('heading');
    expect(tree.children[at - 1].type).not.toBe('heading');
    const before = tree.children.slice(0, at).filter((n) => n.type === 'heading' && n.depth === 2).length;
    expect(before).toBe(placementIndex('modules/fake.mdx', 4));
    expect(found[0].attributes.find((a) => a.name === 'variant').value).toBe(String(variantIndex('modules/fake.mdx')));
  });

  it('adds nothing to a page with fewer than three sections', async () => {
    expect(nudges(await run('# T\n\n## A\n\n## B\n', fake)).length).toBe(0);
  });

  it('ignores ## inside fenced blocks and JSX blocks', async () => {
    const source = '# T\n\n## A\n\n```md\n## x\n## y\n## z\n```\n\n<div>\n\n## inside\n\n</div>\n\n## B\n';
    expect(nudges(await run(source, fake)).length).toBe(0);
  });

  it('honours hide_contribute in the real contributing page', async () => {
    const file = path.join(docs, 'contributing.mdx');
    const { data, content } = matter(fs.readFileSync(file, 'utf8'));
    expect(data.hide_contribute).toBe(true);
    expect(nudges(await run(content, file, data)).length).toBe(0);
    // the same page without the flag would get a nudge, so the check is not vacuous
    expect(nudges(await run(content, file, {})).length).toBe(1);
  });

  it.each([[true], ['true']])('hide_contribute: %j removes the nudge', async (flag) => {
    expect(nudges(await run(body, fake, { hide_contribute: flag })).length).toBe(0);
  });

  it.each([[false], ['false'], [undefined]])('hide_contribute: %j keeps the nudge', async (flag) => {
    expect(nudges(await run(body, fake, { hide_contribute: flag })).length).toBe(1);
  });

  it('does not depend on the file being readable', async () => {
    const missing = path.join(docs, 'modules', 'does-not-exist.mdx');
    expect(nudges(await run(body, missing, { hide_contribute: true })).length).toBe(0);
    expect(nudges(await run(body, missing)).length).toBe(1);
  });

  it('skips files outside site/docs', async () => {
    expect(docPathOf(path.join(docs, '..', 'src', 'x.mdx'))).toBeNull();
    expect(nudges(await run(body, path.join(docs, '..', 'src', 'x.mdx'))).length).toBe(0);
  });

  it.each(['transit.md', 'modules/starox.mdx', 'starboost.mdx'])('real page %s gets one nudge to its own source', async (rel) => {
    const file = path.join(docs, rel);
    const tree = await run(fs.readFileSync(file, 'utf8'), file);
    const found = nudges(tree);
    expect(found.length).toBe(1);
    expect(hrefOf(found[0])).toBe(editUrl(rel));
  });
});
