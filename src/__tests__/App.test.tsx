import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import App from '../App';

describe('App monochrome dot-portrait hero (page 1)', () => {
  it('runs $ -> ANKU$H -> letter jumble -> PORTFOLIO intro and exposes replay + contact controls', () => {
    vi.useFakeTimers();
    try {
      const { container } = render(<App />);
      const heading = screen.getByRole('heading', { level: 1, name: 'PORTFOLIO' });

      expect(container.querySelector('.dot-hero')).toBeInTheDocument();
      expect(container.querySelector('.dot-portrait-canvas')).toBeInTheDocument();
      // Starts with a single centered '$'
      expect(heading.textContent).toBe('$');
      expect(container.querySelector('.dot-wordmark-wrap--entering')).toBeInTheDocument();

      // '$' emerges the remaining letters to form ANKU$H
      act(() => {
        vi.advanceTimersByTime(560);
      });
      expect(heading.textContent).toBe('ANKU$H');
      expect(container.querySelector('.dot-glyph--dollar-slide')).toHaveTextContent('$');

      // Morph starts left-to-right: first letter scrambles, then locks into 'P' while tail is still ANKU$H
      act(() => {
        vi.advanceTimersByTime(1040);
      });
      expect(container.querySelector('.dot-wordmark--morph')).toBeInTheDocument();
      expect(container.querySelector('.dot-glyph-slot--scrambling')).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(420);
      });
      expect(container.querySelector('.dot-glyph-slot--locked .dot-glyph-face')).toHaveTextContent('P');
      expect(container.querySelector('.dot-wordmark--morph')).toBeInTheDocument();

      // All letters lock into PORTFOLIO and hero settles
      act(() => {
        vi.advanceTimersByTime(1200);
      });
      expect(heading.textContent).toBe('PORTFOLIO');
      expect(container.querySelector('.dot-wordmark-wrap--settled')).toBeInTheDocument();
      expect(container.querySelector('.dot-contact-pill')).toHaveAttribute(
        'href',
        expect.stringMatching(/^mailto:/)
      );

      // Replay restarts intro cleanly at '$'
      fireEvent.click(screen.getByRole('button', { name: /Replay dot formation/i }));
      expect(screen.getByRole('heading', { level: 1, name: 'PORTFOLIO' }).textContent).toBe('$');
      expect(container.querySelector('.dot-wordmark-wrap--entering')).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('renders the interactive Projects bookshelf, flips a book open, and closes on Escape', () => {
    const origMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
    try {
      const { container } = render(<App />);
      expect(container.querySelector('.dot-projects--static')).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 2, name: 'PROJECTS' })).toBeInTheDocument();
      expect(container.querySelectorAll('.dot-book')).toHaveLength(8);
      // All books stay closed on the shelf until hovered or focused
      expect(container.querySelector('.dot-book--pulled')).not.toBeInTheDocument();

      // Hovering pulls a book open, leaving the row closes it again
      const atlasBtn = screen.getByRole('button', { name: /ATLAS —/i });
      fireEvent.mouseEnter(atlasBtn);
      expect(atlasBtn).toHaveClass('dot-book--pulled');
      fireEvent.mouseLeave(container.querySelector('.dot-shelf')!);
      expect(container.querySelector('.dot-book--pulled')).not.toBeInTheDocument();

      // Clicking a book flips open the hardcover book spread with preview photo
      fireEvent.click(screen.getByRole('button', { name: /NOCTURNE —/i }));
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 3, name: 'NOCTURNE' })).toBeInTheDocument();
      expect(screen.getByRole('img', { name: 'NOCTURNE preview' })).toHaveAttribute(
        'src',
        '/images/projects/photo-nocturne.webp'
      );

      // Folding the bottom-right corner curl flips smoothly to Spread 2 / 2 (no Next button)
      fireEvent.click(
        screen.getByRole('button', { name: /Fold corner or scroll to turn to next page/i })
      );
      expect(screen.getByRole('heading', { level: 3, name: 'How it was built' })).toBeInTheDocument();
      expect(screen.getByText(/Spread 2 \/ 2/i)).toBeInTheDocument();

      // Escape closes the spread back to the shelf without leaving the book pulled open
      fireEvent.keyDown(window, { key: 'Escape' });
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(container.querySelector('.dot-book--pulled')).not.toBeInTheDocument();

      // Clicking the blank backdrop closes the book too
      fireEvent.click(screen.getByRole('button', { name: /NOCTURNE —/i }));
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: /Close project book/i }));
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

      // Pull-chain toggles daylight theme cleanly via keyboard
      const chain = screen.getByRole('switch', { name: /turn on daylight mode/i });
      expect(chain).toHaveAttribute('aria-checked', 'false');
      fireEvent.keyDown(chain, { key: 'Enter' });
      expect(document.documentElement).toHaveAttribute('data-daylight');
      expect(chain).toHaveAttribute('aria-checked', 'true');
      fireEvent.keyDown(chain, { key: ' ' });
      expect(document.documentElement).not.toHaveAttribute('data-daylight');
    } finally {
      window.matchMedia = origMatchMedia;
    }
  });

  it('mounts the standalone minimalist MobilePortfolio on <= 900px with theme toggle and instant sheet', async () => {
    const origMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('max-width: 900px'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
    try {
      const { container } = render(<App />);
      expect(container.querySelector('.mob-app')).toBeInTheDocument();
      expect(container.querySelector('.dot-hero')).not.toBeInTheDocument();
      expect(container.querySelector('.dot-portrait-canvas')).not.toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 1, name: 'PORTFOLIO' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 2, name: 'PROJECTS' })).toBeInTheDocument();

      // Header theme button toggles daylight attribute
      fireEvent.click(screen.getByRole('button', { name: /Switch to daylight mode/i }));
      expect(document.documentElement).toHaveAttribute('data-daylight');
      fireEvent.click(screen.getByRole('button', { name: /Switch to night mode/i }));
      expect(document.documentElement).not.toHaveAttribute('data-daylight');

      // Opening a row mounts fullscreen sheet, locks body scroll, cycles Next, and closes on Escape
      fireEvent.click(screen.getByRole('button', { name: /NOCTURNE —/i }));
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(document.body.style.overflow).toBe('hidden');
      expect(screen.getByRole('heading', { level: 3, name: 'NOCTURNE' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 4, name: 'How it was built' })).toBeInTheDocument();

      const results = await axe.run(container, {
        rules: { 'color-contrast': { enabled: false } },
      });
      expect(results.violations).toEqual([]);

      fireEvent.click(screen.getByRole('button', { name: /Open next project/i }));
      expect(screen.getByRole('heading', { level: 3, name: 'MERIDIAN' })).toBeInTheDocument();

      fireEvent.keyDown(window, { key: 'Escape' });
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(document.body.style.overflow).toBe('');
    } finally {
      window.matchMedia = origMatchMedia;
    }
  });

  it('passes automated axe-core WCAG accessibility checks', async () => {
    const { container } = render(<App />);
    const results = await axe.run(container, {
      rules: {
        'color-contrast': { enabled: false },
      },
    });
    expect(results.violations).toEqual([]);
  });
});
