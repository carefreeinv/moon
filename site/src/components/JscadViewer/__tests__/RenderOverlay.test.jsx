import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import RenderOverlay, { renderPath } from '../RenderOverlay';

const mode = (name) => ({ params: { mode: name }, imaginePrompt: 'p' });

describe('renderPath', () => {
  it('names the first mode after the page and the others after their mode', () => {
    expect(renderPath('/models/starbay.jscad.js', mode('exterior'), 0)).toBe('/img/grok-renders/starbay.jpg');
    expect(renderPath('/models/starbay.jscad.js', mode('interior'), 1)).toBe(
      '/img/grok-renders/starbay--interior.jpg',
    );
  });

  it('has no render without a model path or a prompt', () => {
    expect(renderPath(undefined, mode('exterior'), 0)).toBeNull();
    expect(renderPath('/models/starbay.jscad.js', { params: {} }, 0)).toBeNull();
  });
});

describe('RenderOverlay', () => {
  it('stays hidden until its image loads, and again for the next image', () => {
    const { container, rerender } = render(<RenderOverlay src="/a.jpg" alt="a" height={500} />);
    expect(container.firstChild.style.visibility).toBe('hidden');
    fireEvent.load(screen.getByAltText('a'));
    expect(container.firstChild.style.visibility).toBe('visible');
    rerender(<RenderOverlay src="/b.jpg" alt="b" height={500} />);
    expect(container.firstChild.style.visibility).toBe('hidden');
  });

  it('is opaque, uncovers at once, and fades back in', () => {
    const { container, rerender } = render(<RenderOverlay src="/a.jpg" alt="a" height={500} />);
    const el = container.firstChild;
    expect(el.style.opacity).toBe('1');
    rerender(<RenderOverlay src="/a.jpg" alt="a" height={500} phase="hidden" />);
    expect(el.style.opacity).toBe('0');
    expect(el.style.transition).toBe('none');
    expect(el.getAttribute('aria-hidden')).toBe('true');
    rerender(<RenderOverlay src="/a.jpg" alt="a" height={500} phase="fading" />);
    expect(el.style.opacity).toBe('1');
    expect(el.style.transition).toMatch(/opacity 3000ms/);
    expect(el.hasAttribute('aria-hidden')).toBe(false);
  });
});
