import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import RenderSlideshow, { SLIDE_MS } from '..';

const slides = ['one', 'two', 'three', 'four'].map((name) => ({
  file: `${name}.jpg`, title: name, line: name, to: `/docs/${name}`, focus: '50% 50%',
}));

const current = (view) => view.getByRole('button', { current: true }).getAttribute('aria-label');
const tick = () => act(() => { vi.advanceTimersByTime(SLIDE_MS); });
const setReducedMotion = (matches) => {
  window.matchMedia = () => ({ matches, addEventListener() {}, removeEventListener() {} });
};

describe('RenderSlideshow', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('IntersectionObserver', undefined);
    setReducedMotion(false);
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('advances by itself and wraps around', () => {
    const view = render(<RenderSlideshow slides={slides} />);
    expect(current(view)).toBe('Slide 1: one');
    tick();
    expect(current(view)).toBe('Slide 2: two');
    tick();
    tick();
    tick();
    expect(current(view)).toBe('Slide 1: one');
  });

  it('requests only the current and next image at first', () => {
    const { container } = render(<RenderSlideshow slides={slides} />);
    expect([...container.querySelectorAll('img')].map((i) => i.getAttribute('src'))).toEqual([
      '/moon/img/grok-renders/one.jpg',
      '/moon/img/grok-renders/two.jpg',
    ]);
  });

  it('stops while paused and resumes on play', () => {
    const view = render(<RenderSlideshow slides={slides} />);
    fireEvent.click(view.getByLabelText('Pause slideshow'));
    tick();
    expect(current(view)).toBe('Slide 1: one');
    fireEvent.click(view.getByLabelText('Play slideshow'));
    tick();
    expect(current(view)).toBe('Slide 2: two');
  });

  it('stops while hovered', () => {
    const view = render(<RenderSlideshow slides={slides} />);
    const show = view.container.querySelector('section');
    fireEvent.mouseEnter(show);
    tick();
    expect(current(view)).toBe('Slide 1: one');
    fireEvent.mouseLeave(show);
    tick();
    expect(current(view)).toBe('Slide 2: two');
  });

  it('moves with previous, next and the dots', () => {
    const view = render(<RenderSlideshow slides={slides} />);
    fireEvent.click(view.getByLabelText('Previous slide'));
    expect(current(view)).toBe('Slide 4: four');
    fireEvent.click(view.getByLabelText('Next slide'));
    expect(current(view)).toBe('Slide 1: one');
    fireEvent.click(view.getByLabelText('Slide 3: three'));
    expect(current(view)).toBe('Slide 3: three');
  });

  it('does not autoplay with reduced motion, but the controls work', () => {
    setReducedMotion(true);
    const view = render(<RenderSlideshow slides={slides} />);
    tick();
    expect(current(view)).toBe('Slide 1: one');
    expect(view.queryByLabelText('Pause slideshow')).toBeNull();
    fireEvent.click(view.getByLabelText('Next slide'));
    expect(current(view)).toBe('Slide 2: two');
  });
});
