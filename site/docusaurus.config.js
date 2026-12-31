// @ts-check
const { themes } = require('prism-react-renderer');
const { DONATE_URL, COPY } = require('./src/donate');
const contributeNudge = require('./src/remark/contribute-nudge');

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Luna Base Alpha',
  tagline: 'Starship-compatible infrastructure for the Shackleton Crater rim',
  // Public site: GitHub Pages, served at https://carefreeinv.com/moon/.
  // Site-absolute asset paths in components must go through useBaseUrl so the
  // /moon/ prefix is applied; Link `to` props get it automatically.
  url: 'https://carefreeinv.com',
  baseUrl: '/moon/',
  // Pinned explicitly rather than left undefined so the deployed URL shape can't
  // drift. It must stay `false`: the docs use relative links like
  // `./modules/starmail/`, which only resolve correctly from an extensionless
  // parent path (/docs/starboost, not /docs/starboost/). Setting this to `true`
  // silently reparents every such link and fails the build via onBrokenLinks.
  // With `false` the build emits flat files (docs/starboost.html), which is
  // exactly what GitHub Pages serves for the extensionless URL /docs/starboost.
  trailingSlash: false,
  onBrokenLinks: 'throw',
  onBrokenMarkdownLinks: 'warn',

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: './sidebars.js',
          routeBasePath: 'docs',
          remarkPlugins: [contributeNudge],
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      }),
    ],
  ],

  // ```mermaid fences render as diagrams (all docs diagrams use them).
  // site/scripts/__tests__/mermaid.test.js checks they parse.
  markdown: { mermaid: true },
  themes: ['@docusaurus/theme-mermaid'],
  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      // Default share card (og:image / twitter:image) for every page without its own
      // `image:` front matter. Made by scripts/generate-social-cards.js, committed.
      image: 'img/social/default.jpg',
      metadata: [
        { name: 'twitter:card', content: 'summary_large_image' },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        {
          property: 'og:image:alt',
          content: 'Luna Base Alpha: an illustrated scene of a lunar base process, with the site title and tagline across the top.',
        },
      ],
      mermaid: {
        theme: { light: 'neutral', dark: 'dark' },
        // Lines are broken by hand with <br/>; the 200 px default re-wraps them.
        // Natural size, so a wide diagram scrolls on a phone instead of
        // shrinking until its text cannot be read (see custom.css).
        options: { flowchart: { wrappingWidth: 360, useMaxWidth: false } },
      },
      colorMode: {
        defaultMode: 'dark',
        disableSwitch: false,
        respectPrefersColorScheme: true,
      },
      navbar: {
        title: 'Luna Base Alpha',
        logo: {
          alt: 'Luna Base Alpha',
          src: 'img/logo.svg',
          srcDark: 'img/logo.svg',
        },
        items: [
          {
            type: 'docSidebar',
            sidebarId: 'mainSidebar',
            position: 'left',
            label: 'Docs',
          },
          {
            to: '/game',
            label: '▶ Play',
            position: 'left',
          },
          {
            type: 'dropdown',
            label: 'Beta',
            position: 'right',
            className: 'navbar-beta',
            items: [
              {
                type: 'html',
                className: 'navbar-beta__note',
                value: 'This site is in <strong>early beta</strong>. Models, views and renders are still being checked, and some will be wrong or change. Most figures have not been fact-checked.',
              },
              {
                to: '/docs/contributing#help-check-the-pages',
                label: 'Help check the facts',
              },
            ],
          },
          {
            href: DONATE_URL,
            label: COPY.button,
            position: 'right',
            className: 'navbar-donate',
          },
          {
            href: 'https://github.com/carefreeinv/moon',
            label: 'GitHub',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Docs',
            items: [
              { label: 'Welcome', to: '/docs/intro' },
              { label: 'Starboost', to: '/docs/starboost' },
              { label: 'Starboost Modules', to: '/docs/modules/' },
              { label: 'Transit System', to: '/docs/transit' },
            ],
          },
          {
            title: 'Community',
            items: [
              { label: 'Contribute', to: '/docs/contributing' },
              { label: 'GitHub', href: 'https://github.com/carefreeinv/moon' },
              { label: COPY.button, href: DONATE_URL },
            ],
          },
          {
            title: 'Tools',
            items: [
              { label: 'OpenJSCAD', href: 'https://openjscad.xyz' },
            ],
          },
        ],
        copyright: `Luna Base Alpha — Shackleton Crater, Lunar South Pole`,
      },
      prism: {
        theme: themes.github,
        darkTheme: themes.dracula,
        additionalLanguages: ['javascript'],
      },
    }),
};

module.exports = config;
