// Test stand-in for @docusaurus/Link (a webpack alias vitest cannot resolve).
export default function Link({ to, children, ...rest }) {
  return <a href={to} {...rest}>{children}</a>;
}
