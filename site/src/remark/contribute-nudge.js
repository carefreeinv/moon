// Remark plugin: inserts one <ContributeNudge /> between the top-level `##`
// sections of each docs page. Position and wording are seeded by the page's
// path, so every build agrees. Only the root's direct children are walked, so a
// fenced block or a JSX block can never be split.

const fs = require('fs');
const path = require('path');
const { MIN_SECTIONS, editUrl, placementIndex, variantIndex } = require('../contribute');

const DOCS_ROOT = path.join(__dirname, '..', '..', 'docs');

/** True when the page's front matter sets `hide_contribute: true` (the loader strips it before remark runs). */
function hidden(filePath) {
  try {
    const head = fs.readFileSync(filePath, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/);
    return Boolean(head && /^hide_contribute:\s*true\s*$/m.test(head[1]));
  } catch {
    return false;
  }
}

function nudgeNode(href, variant) {
  const attr = (name, value) => ({ type: 'mdxJsxAttribute', name, value });
  return {
    type: 'mdxJsxFlowElement',
    name: 'ContributeNudge',
    attributes: [
      attr('href', href),
      attr('variant', String(variant)),
    ],
    children: [],
  };
}

/** Pure part, exported for tests: the page's path relative to site/docs, or null for files outside it. */
function docPathOf(filePath) {
  if (!filePath) return null;
  const rel = path.relative(DOCS_ROOT, filePath).split(path.sep).join('/');
  return rel.startsWith('..') ? null : rel;
}

function contributeNudge() {
  return (tree, file) => {
    const docPath = docPathOf(file.path);
    if (!docPath || hidden(file.path)) return;
    const sections = tree.children
      .map((node, index) => ({ node, index }))
      .filter(({ node }) => node.type === 'heading' && node.depth === 2);
    if (sections.length < MIN_SECTIONS) return;
    const target = sections[placementIndex(docPath, sections.length)];
    tree.children.splice(target.index, 0, nudgeNode(editUrl(docPath), variantIndex(docPath)));
  };
}

module.exports = contributeNudge;
module.exports.docPathOf = docPathOf;
