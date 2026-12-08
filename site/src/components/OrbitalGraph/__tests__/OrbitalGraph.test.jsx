import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import OrbitalGraph from '../index';

// katex does DOM mutations; stub it to avoid SSR/font-loading issues in jsdom
vi.mock('katex', () => ({
  default: {
    renderToString: vi.fn((tex) => `<span class="katex-mock">${tex}</span>`),
  },
}));

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function renderGraph(props = {}) {
  return render(
    <OrbitalGraph
      scenario="circular"
      params={{ altitude: 100 }}
      height={400}
      autoPlay={false}
      showMath={true}
      {...props}
    />,
  );
}

// ---------------------------------------------------------------------------
// Mount / smoke tests
// ---------------------------------------------------------------------------

describe('OrbitalGraph — rendering', () => {
  it('renders without crashing (circular)', () => {
    expect(() => renderGraph({ scenario: 'circular' })).not.toThrow();
  });

  it('renders without crashing (elliptical)', () => {
    expect(() => renderGraph({ scenario: 'elliptical' })).not.toThrow();
  });

  it('renders without crashing (hohmann)', () => {
    expect(() => renderGraph({ scenario: 'hohmann' })).not.toThrow();
  });

  it('renders without crashing (lunar-insertion)', () => {
    expect(() => renderGraph({ scenario: 'lunar-insertion' })).not.toThrow();
  });

  it('renders without crashing for unknown scenario', () => {
    expect(() => renderGraph({ scenario: 'warp-drive' })).not.toThrow();
  });

  it('renders a <canvas> element', () => {
    const { container } = renderGraph();
    expect(container.querySelector('canvas')).not.toBeNull();
  });

  it('canvas height attribute is applied', () => {
    const { container } = renderGraph({ height: 350 });
    // The effect sizes the canvas bitmap; the wrapper's CSS height follows the prop.
    const canvas = container.querySelector('canvas');
    expect(canvas.height).toBe(350);
    expect(canvas.parentElement.style.height).toBe('350px');
  });
});

// ---------------------------------------------------------------------------
// Math panel
// ---------------------------------------------------------------------------

describe('OrbitalGraph — math panel', () => {
  it('renders the "Orbital Parameters" heading when showMath=true', () => {
    renderGraph({ showMath: true });
    expect(screen.getByText('Orbital Parameters')).toBeInTheDocument();
  });

  it('does not render the math panel when showMath=false', () => {
    renderGraph({ showMath: false });
    expect(screen.queryByText('Orbital Parameters')).toBeNull();
  });

  it('shows equation labels for the circular scenario', () => {
    renderGraph({ scenario: 'circular', showMath: true });
    expect(screen.getByText('Orbital radius')).toBeInTheDocument();
    expect(screen.getByText('Circular velocity')).toBeInTheDocument();
  });

  it('shows equation labels for the hohmann scenario', () => {
    renderGraph({ scenario: 'hohmann', showMath: true });
    expect(screen.getByText('Departure Δv')).toBeInTheDocument();
    expect(screen.getByText('Arrival Δv')).toBeInTheDocument();
    expect(screen.getByText('Total Δv')).toBeInTheDocument();
  });

  it('shows equation labels for the lunar-insertion scenario', () => {
    renderGraph({ scenario: 'lunar-insertion', showMath: true });
    expect(screen.getByText('LOI retrograde Δv')).toBeInTheDocument();
    expect(screen.getByText('LLO circular velocity')).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Scenario label in header
// ---------------------------------------------------------------------------

describe('OrbitalGraph — scenario header label', () => {
  const cases = [
    ['circular',         'Circular Orbit'],
    ['elliptical',       'Elliptical Orbit'],
    ['hohmann',          'Hohmann Transfer'],
    ['lunar-insertion',  'Lunar Orbital Insertion'],
  ];

  it.each(cases)('scenario "%s" shows label "%s"', (scenario, label) => {
    renderGraph({ scenario });
    expect(screen.getByText(label)).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Orbit legend
// ---------------------------------------------------------------------------

describe('OrbitalGraph — legend', () => {
  it('circular: one legend entry', () => {
    const { container } = renderGraph({ scenario: 'circular' });
    const swatches = container.querySelectorAll('[class*="legendSwatch"]');
    expect(swatches).toHaveLength(1);
  });

  it('hohmann: three legend entries (departure, arrival, transfer)', () => {
    const { container } = renderGraph({ scenario: 'hohmann' });
    const swatches = container.querySelectorAll('[class*="legendSwatch"]');
    expect(swatches).toHaveLength(3);
  });

  it('lunar-insertion: two legend entries (LLO + approach)', () => {
    const { container } = renderGraph({ scenario: 'lunar-insertion' });
    const swatches = container.querySelectorAll('[class*="legendSwatch"]');
    expect(swatches).toHaveLength(2);
  });
});

// ---------------------------------------------------------------------------
// Scrubber + play controls
// ---------------------------------------------------------------------------

describe('OrbitalGraph — scrubber', () => {
  it('renders a range input', () => {
    renderGraph();
    expect(screen.getByRole('slider')).toBeInTheDocument();
  });

  it('range input has min=0 and max=360', () => {
    renderGraph();
    const slider = screen.getByRole('slider');
    expect(slider).toHaveAttribute('min', '0');
    expect(slider).toHaveAttribute('max', '360');
  });

  it('shows a time label starting with "t ="', () => {
    renderGraph();
    expect(screen.getByText(/^t = /)).toBeInTheDocument();
  });

  it('play button exists and is clickable without throwing', () => {
    renderGraph({ autoPlay: false });
    const btn = screen.getByRole('button', { name: /play|pause/i });
    expect(() => fireEvent.click(btn)).not.toThrow();
  });

  it('toggling play button switches aria-label', () => {
    renderGraph({ autoPlay: false });
    const btn = screen.getByRole('button');
    // starts paused → shows play icon
    expect(btn.textContent).toBe('▶');
    fireEvent.click(btn);
    expect(btn.textContent).toBe('⏸');
    fireEvent.click(btn);
    expect(btn.textContent).toBe('▶');
  });

  it('scrubbing updates the time label', () => {
    renderGraph({ autoPlay: false });
    const slider = screen.getByRole('slider');
    fireEvent.change(slider, { target: { value: '180' } });
    expect(screen.getByText(/^t = /)).toHaveTextContent('t = 0.500 T');
  });
});
