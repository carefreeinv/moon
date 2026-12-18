// One place for the repository address, the nudge wording and the seeded choice
// of where each docs page shows its nudge. CommonJS so the remark plugin (loaded
// by docusaurus.config.js) and the React component share it.

const REPO_URL = 'https://github.com/carefreeinv/moon';
const BRANCH = 'main';
// Page sources live here, relative to the repository root.
const DOCS_DIR = 'site/docs';
const MIN_SECTIONS = 3;

// Each variant is [text before the link, link text, text after the link].
const COPY = [
  ['Have an idea? Spot an issue? ', 'Contribute!', ''],
  ['Something wrong or missing on this page? ', 'Edit it on GitHub.', ''],
  ['Know better? ', 'Suggest a change to this page', ' on GitHub.'],
];

/** FNV-1a 32-bit hash of a string: stable across builds and platforms. */
function hash(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

/** Forward-slash form of a path, whatever platform produced it. */
function normalize(sourcePath) {
  return String(sourcePath).replace(/\\/g, '/');
}

/** GitHub web-editor URL for a page source, given its path relative to site/docs. */
function editUrl(docPath) {
  const rel = normalize(docPath).replace(/^\/+/, '');
  return `${REPO_URL}/edit/${BRANCH}/${DOCS_DIR}/${rel}`;
}

/** Stable index in [0, count) for a page path; salt keeps position and wording independent. */
function pick(docPath, count, salt = '') {
  return hash(`${salt}${normalize(docPath)}`) % count;
}

/**
 * Which top-level section the nudge goes before, as an index into the page's
 * `##` headings: never the first, so it is always between two sections and, with
 * at least three, never after the last. Returns -1 when the page gets none.
 */
function placementIndex(docPath, sectionCount) {
  if (sectionCount < MIN_SECTIONS) return -1;
  return 1 + pick(docPath, sectionCount - 1, 'place:');
}

/** Index of the wording variant for a page. */
function variantIndex(docPath) {
  return pick(docPath, COPY.length, 'copy:');
}

module.exports = {
  REPO_URL,
  BRANCH,
  DOCS_DIR,
  MIN_SECTIONS,
  COPY,
  hash,
  editUrl,
  pick,
  placementIndex,
  variantIndex,
};
