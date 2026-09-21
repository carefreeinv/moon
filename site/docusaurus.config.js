// @ts-check
const { themes } = require('prism-react-renderer');

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Luna Base Alpha',
  tagline: 'Starship-compatible infrastructure for the Shackleton Crater rim',
  url: 'https://luna.carefreeinv.com',
  baseUrl: '/',
  // Pinned explicitly rather than left undefined so the deployed URL shape can't
  // drift. It must stay `false`: the docs use relative links like
  // `./modules/starmail/`, which only resolve correctly from an extensionless
  // parent path (/docs/starboost, not /docs/starboost/). Setting this to `true`
  // silently reparents every such link and fails the build via onBrokenLinks.
  // With `false` the build emits flat files (docs/starboost.html), which is
  // exactly what Cloudflare Pages serves for the extensionless URL /docs/starboost.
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
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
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
            href: 'https://github.com',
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
