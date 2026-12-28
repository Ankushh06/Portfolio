export interface NavItem {
  label: string;
  href: string;
}

export interface SocialLinkItem {
  id: 'github' | 'linkedin' | 'instagram' | 'email';
  label: string;
  href: string;
}

export interface HeroConfig {
  /** Monogram initials shown in the top-left personal mark */
  monogram: string;
  /** Optional subtle brand descriptor next to monogram (leave empty to show mark only) */
  monogramTag: string;
  /** Top-right navigation links */
  navItems: NavItem[];
  /** Left-edge social links */
  socials: SocialLinkItem[];
  /** Editable placeholder labels positioned around the hero typography */
  labels: {
    greeting: string;
    name: string;
    nameLead: string;
    nameAccent: string;
    taglinePrefix: string;
    taglineHighlight: string;
    taglineSuffix: string;
    roleLeft: string;
    roleRight: string;
    scriptNote: readonly [string, string, string];
  };
  /** Split or unified main headline — visually framed around the centered 3D character */
  headline: {
    leftWord: string;
    rightWord: string;
    fullText: string;
  };
  /** Bottom-center scroll cue text */
  scrollCue: string;
}

/**
 * Editable Hero Configuration
 * Update any placeholder values here to personalize your portfolio hero section.
 */
export const HERO_CONFIG: HeroConfig = {
  monogram: 'AKS',
  monogramTag: 'STUDIO',
  navItems: [
    { label: 'Home', href: '#home' },
    { label: 'Projects', href: '#projects' },
    { label: 'Contact', href: '#contact' },
  ],
  socials: [
    { id: 'github', label: 'GitHub', href: '#github' },
    { id: 'linkedin', label: 'LinkedIn', href: '#linkedin' },
    { id: 'instagram', label: 'Instagram', href: '#instagram' },
    { id: 'email', label: 'Email', href: '#contact' },
  ],
  labels: {
    greeting: "HI, I'M",
    name: 'ANKUSH KUMAR SINGH',
    nameLead: 'Ankush',
    nameAccent: 'Kumar Singh',
    taglinePrefix: 'Turning ideas into',
    taglineHighlight: 'interactive',
    taglineSuffix: 'digital experiences.',
    roleLeft: 'BUILDING DIGITAL EXPERIENCES',
    roleRight: 'DESIGN · CODE · INTERACTION',
    scriptNote: ['Code', 'Create', 'Innovate'],
  },
  headline: {
    leftWord: 'PORT',
    rightWord: 'FOLIO',
    fullText: 'PORTFOLIO',
  },
  scrollCue: 'SCROLL TO EXPLORE',
};
