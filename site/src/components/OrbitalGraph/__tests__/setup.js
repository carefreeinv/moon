import '@testing-library/jest-dom';

// ---------------------------------------------------------------------------
// Minimal canvas mock — jsdom does not implement the Canvas 2D API.
// We replace getContext with a jest spy that returns a stubbed context object.
// ---------------------------------------------------------------------------

const ctxMethods = [
  'fillRect', 'clearRect', 'beginPath', 'closePath', 'moveTo', 'lineTo',
  'stroke', 'fill', 'arc', 'ellipse', 'save', 'restore', 'translate',
  'rotate', 'scale', 'setLineDash', 'fillText', 'strokeText',
  'createRadialGradient', 'createLinearGradient',
];

const gradientMock = { addColorStop: vi.fn() };

const ctxMock = {
  canvas: { width: 800, height: 480 },
  fillStyle:   '',
  strokeStyle: '',
  lineWidth:   1,
  font:        '',
  globalAlpha: 1,
  shadowColor: '',
  shadowBlur:  0,
  createRadialGradient: vi.fn(() => gradientMock),
  createLinearGradient: vi.fn(() => gradientMock),
};
ctxMethods.forEach((m) => {
  if (!ctxMock[m]) ctxMock[m] = vi.fn();
});

// Patch HTMLCanvasElement.prototype.getContext
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: vi.fn(() => ctxMock),
  writable: true,
});

// ResizeObserver is not available in jsdom
global.ResizeObserver = class {
  observe()    {}
  unobserve()  {}
  disconnect() {}
};

// requestAnimationFrame / cancelAnimationFrame stubs.
// Do NOT invoke the callback immediately — that would trigger an infinite
// animation loop and stack overflow.  Tests only need the component to
// mount and render its initial DOM; they don't need frames to fire.
global.requestAnimationFrame = vi.fn(() => 1);
global.cancelAnimationFrame  = vi.fn();
