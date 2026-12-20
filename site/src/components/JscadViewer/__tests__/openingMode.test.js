import { describe, it, expect } from 'vitest';
import { openingModeIndex, renderId } from '../openingMode';
import { renderPath } from '../RenderOverlay';

const src = '/models/starx.jscad.js';
const m = (mode, prompt = 'p') => ({ params: { mode }, imaginePrompt: prompt });
const modes = [m('exterior'), m('interior'), m('descent')];

describe('renderId', () => {
  it('names the first mode for the page and the rest page--mode; none without a prompt or a model path', () => {
    expect(renderId(src, modes[0], 0)).toBe('starx');
    expect(renderId(src, modes[1], 1)).toBe('starx--interior');
    expect(renderId(src, { params: { mode: 'x' } }, 1)).toBeNull();
    expect(renderId('https://x/models/a.jscad.js', modes[0], 0)).toBeNull();
    expect(renderPath(src, modes[1], 1)).toBe('/img/grok-renders/starx--interior.jpg');
  });
});

describe('openingModeIndex', () => {
  it('opens on an Interior mode that has a render', () => {
    expect(openingModeIndex(modes, src, ['starx', 'starx--interior'])).toBe(1);
  });
  it('opens on the first mode with a render when Interior has none', () => {
    expect(openingModeIndex(modes, src, ['starx'])).toBe(0);
    expect(openingModeIndex(modes, src, ['starx--descent'])).toBe(2);
  });
  it('keeps the old rule (Interior, else the first mode) when the page has no render', () => {
    expect(openingModeIndex(modes, src, [])).toBe(1);
    expect(openingModeIndex([m('exterior'), m('descent')], src, [])).toBe(0);
  });
});
