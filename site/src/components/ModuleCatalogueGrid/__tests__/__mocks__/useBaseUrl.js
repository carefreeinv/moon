// Test stand-in for @docusaurus/useBaseUrl, using the site's /moon/ base.
export default function useBaseUrl(path) {
  return `/moon${path}`;
}
