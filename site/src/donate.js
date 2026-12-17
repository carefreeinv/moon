// One place for the donation link and the wording around it. It is CommonJS so
// docusaurus.config.js can require it as well as the React components.

const DONATE_URL = 'https://donate.stripe.com/28E6oHeq8fxQ5p7fmBdjO01';

const COPY = {
  button: 'Donate',
  home: "Luna Base Alpha is free and open. If it's useful, help keep it going.",
  page: 'Enjoy this page? Donations help keep the models and renders coming.',
  more: 'Help fund more modules, models and renders.',
  contributing: 'Not a coder? You can still help — donate to the project.',
};

module.exports = { DONATE_URL, COPY };
