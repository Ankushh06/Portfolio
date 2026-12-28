import { describe, expect, it } from 'vitest';
import { HERO_CONFIG } from '../config/heroConfig';

describe('HERO_CONFIG', () => {
  it('contains editable identity placeholders and navigation items', () => {
    expect(HERO_CONFIG.monogram).toBe('AKS');
    expect(HERO_CONFIG.labels.name).toBe('ANKUSH KUMAR SINGH');
    expect(HERO_CONFIG.labels.roleLeft).toBe('BUILDING DIGITAL EXPERIENCES');
    expect(HERO_CONFIG.labels.roleRight).toBe('DESIGN · CODE · INTERACTION');
    expect(HERO_CONFIG.socials.map((s) => s.label)).toEqual([
      'GitHub',
      'LinkedIn',
      'Instagram',
      'Email',
    ]);
    expect(HERO_CONFIG.headline.leftWord + HERO_CONFIG.headline.rightWord).toBe(
      HERO_CONFIG.headline.fullText
    );
    expect(HERO_CONFIG.scrollCue).toBe('SCROLL TO EXPLORE');
  });

  it('defines safe internal anchor hrefs for top-right navigation', () => {
    const labels = HERO_CONFIG.navItems.map((item) => item.label);
    expect(labels).toEqual(['Home', 'Projects', 'Contact']);
    for (const item of HERO_CONFIG.navItems) {
      expect(item.href.startsWith('#')).toBe(true);
    }
  });
});
