import Footer from '@theme-original/DocItem/Footer';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import DonateCta from '@site/src/components/Donate';

// A wrapper, not an ejected copy: every docs page ends with one line asking for
// a donation. A page that places its own sets `hide_donate: true` in front matter.
export default function FooterWrapper(props) {
  const { frontMatter } = useDoc();
  return (
    <>
      <Footer {...props} />
      {!frontMatter.hide_donate && <DonateCta compact />}
    </>
  );
}
