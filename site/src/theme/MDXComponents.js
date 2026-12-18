import MDXComponents from '@theme-original/MDXComponents';
import ContributeNudge from '@site/src/components/ContributeNudge';

// The remark plugin in src/remark/contribute-nudge.js inserts <ContributeNudge />
// into docs pages; registering it here keeps the .mdx files free of imports.
export default {
  ...MDXComponents,
  ContributeNudge,
};
