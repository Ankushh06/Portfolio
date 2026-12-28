export interface ProjectBook {
  id: string;
  index: string;
  /** Short title printed vertically on the spine and boldly on the front cover. */
  title: string;
  /** One-line tagline shown underneath the pulled book on hover. */
  tagline: string;
  year: string;
  category: string;
  /** 2-3 sentence overview shown inside the open full-page spread. */
  description: string;
  stack: readonly string[];
  /** Path inside public/ to the editorial monochrome cover plate. */
  coverImage: string;
  /** Path inside public/ to the project preview photo displayed on the open right page. */
  previewImage: string;
  /** Caption beneath the preview photo inside the open book. */
  previewCaption: string;
  /** Short technical highlights shown on page 2 inside the open book. */
  highlights: readonly string[];
  /** Light bone/silver jackets use dark ink + multiply blending; dark jackets use silver ink + screen. */
  tone: 'light' | 'dark';
  spineBg: string;
  coverBg: string;
  /** Relative spine thickness in pixels (desktop baseline) for tactile shelf variation. */
  spineWidth: number;
  /** Relative height factor (0.90–1.03) aligned on the bottom shelf baseline. */
  heightScale: number;
  /** Add your real HTTPS live demo URL to render a Live link. */
  liveUrl?: string;
  /** Add your real HTTPS repository URL to render a Code link. */
  repoUrl?: string;
}

export interface ProjectsConfig {
  title: string;
  items: readonly ProjectBook[];
  ctaLabel: string;
  ctaHref: string;
}

/**
 * Editable Projects Bookshelf Configuration (dummy starter entries)
 * Swap titles, descriptions, cover paths, and HTTPS links with your real work anytime.
 */
export const PROJECTS_CONFIG: ProjectsConfig = {
  title: 'PROJECTS',
  items: [
    {
      id: 'nocturne',
      index: '01',
      title: 'NOCTURNE',
      tagline: 'A reactive audio-visual synth lab in the browser',
      year: '2026',
      category: 'Audio Lab',
      description:
        'An experimental soundscape instrument that maps real-time frequency bins to orbital geometry and lunar light fields. Built to make Web Audio synthesis feel calm, tactile, and immediately playable from a keyboard or trackpad.',
      stack: ['Web Audio', 'Canvas 2D', 'TypeScript'],
      coverImage: '/images/projects/cover-nocturne.webp',
      previewImage: '/images/projects/photo-nocturne.webp',
      previewCaption: 'Plate 01 — Real-time waveform & harmonic synth deck',
      highlights: [
        'Low-latency Web Audio oscillator graph with live FFT analysis',
        'Canvas 2D radial waveform rendering locked to 60fps',
        'Full keyboard & pointer modulation for expressive play',
      ],
      tone: 'dark',
      spineBg: '#1c2d4a',
      coverBg: '#1c2d4a',
      spineWidth: 58,
      heightScale: 1.0,
    },
    {
      id: 'meridian',
      index: '02',
      title: 'MERIDIAN',
      tagline: 'Precision timezone & daylight planner for remote teams',
      year: '2026',
      category: 'Web App',
      description:
        'A minimal astral dial that visualizes overlapping working hours across continents without spreadsheet clutter. Scrub any meridian arc to preview daylight shifts, meeting windows, and live team status in a single glance.',
      stack: ['React', 'TypeScript', 'CSS'],
      coverImage: '/images/projects/cover-meridian.webp',
      previewImage: '/images/projects/photo-meridian.webp',
      previewCaption: 'Plate 01 — Overlap window & scrubbable daylight dial',
      highlights: [
        'Instant overlap shading across five global time zones',
        'Pointer-scrubbable meridian needle with DST awareness',
        'Zero external calendar API dependencies for privacy',
      ],
      tone: 'light',
      spineBg: '#ece6d8',
      coverBg: '#ece6d8',
      spineWidth: 50,
      heightScale: 0.94,
    },
    {
      id: 'kinetic',
      index: '03',
      title: 'KINETIC',
      tagline: 'Scroll choreography & physics easing playground',
      year: '2026',
      category: 'Motion',
      description:
        'A sandbox for tuning spring curves, staggered scroll triggers, and micro-interactions before dropping them into production interfaces. Exports clean CSS transitions and frame-independent motion configs.',
      stack: ['React', 'GSAP', 'Vite'],
      coverImage: '/images/projects/cover-kinetic.webp',
      previewImage: '/images/projects/photo-kinetic.webp',
      previewCaption: 'Plate 01 — Spring curve editor & staggered track preview',
      highlights: [
        'Live stiffness, damping, and mass curve plotting',
        'Interactive multi-track stagger preview cards',
        'One-click copy for clean CSS easing configs',
      ],
      tone: 'dark',
      spineBg: '#8f2524',
      coverBg: '#8f2524',
      spineWidth: 54,
      heightScale: 0.97,
    },
    {
      id: 'atlas',
      index: '04',
      title: 'ATLAS',
      tagline: 'Interactive topographic terrain & contour viewer',
      year: '2025',
      category: '3D Scene',
      description:
        'Procedural alpine elevation meshes rendered as clean archival contour prints with real-time camera orbiting. Designed to feel like flipping through a monochrome cartography volume on dark studio glass.',
      stack: ['Three.js', 'GLSL', 'TypeScript'],
      coverImage: '/images/projects/cover-atlas.webp',
      previewImage: '/images/projects/photo-atlas.webp',
      previewCaption: 'Plate 01 — Procedural alpine wireframe & contour mesh',
      highlights: [
        'Multi-octave elevation field rendered with crisp contours',
        'Smooth damped orbit camera tuned for dark studio glass',
        'Automatic GPU resource disposal & DPR clamping',
      ],
      tone: 'light',
      spineBg: '#c4ccc1',
      coverBg: '#c4ccc1',
      spineWidth: 62,
      heightScale: 1.03,
    },
    {
      id: 'pulse',
      index: '05',
      title: 'PULSE',
      tagline: 'Algorithmic signal visualizer & DSA study deck',
      year: '2025',
      category: 'Tool',
      description:
        'Turns classic sorting, graph traversal, and Fourier transform steps into quiet, high-contrast rhythmic patterns. Lets you pause, step frame-by-frame, and compare time complexity visually instead of reading dry traces.',
      stack: ['C++', 'WebAssembly', 'React'],
      coverImage: '/images/projects/cover-pulse.webp',
      previewImage: '/images/projects/photo-pulse.webp',
      previewCaption: 'Plate 01 — Step-through merge pass & complexity HUD',
      highlights: [
        'Frame-by-frame playback across classic sorting & FFT passes',
        'High-contrast active pointer markers for rapid study',
        'Built to pair C++ logic with crisp browser inspection',
      ],
      tone: 'dark',
      spineBg: '#1e4d3a',
      coverBg: '#1e4d3a',
      spineWidth: 48,
      heightScale: 0.91,
    },
    {
      id: 'folio',
      index: '06',
      title: 'FOLIO',
      tagline: 'Editorial portfolio template with halftone particle intro',
      year: '2025',
      category: 'Editorial',
      description:
        'A monochrome creative developer showcase pairing an interactive stipple portrait with crisp kinetic typography and zero heavy frameworks. Tuned for 60fps rendering, full keyboard navigation, and reduced-motion fallbacks.',
      stack: ['React', 'Canvas 2D', 'Vitest'],
      coverImage: '/images/projects/cover-folio.webp',
      previewImage: '/images/projects/photo-folio.webp',
      previewCaption: 'Plate 01 — Halftone stipple portrait & kinetic intro',
      highlights: [
        'Custom Canvas 2D stipple synthesizer with comet exit',
        'Scroll-linked 3D split-flap morph & interactive Book Flip',
        'WCAG 2.2 AA reduced-motion fallback & OWASP-clean build',
      ],
      tone: 'light',
      spineBg: '#cf9c36',
      coverBg: '#cf9c36',
      spineWidth: 56,
      heightScale: 0.99,
    },
    {
      id: 'drift',
      index: '07',
      title: 'DRIFT',
      tagline: 'Ambient focus timer with procedural ocean waves',
      year: '2024',
      category: 'Experiment',
      description:
        'A distraction-free deep-work companion where wave cadence gently tracks your session progress without ticking clocks or harsh notifications. Built around quiet monochrome contrast for late-night study sessions.',
      stack: ['JavaScript', 'Canvas 2D', 'PWA'],
      coverImage: '/images/projects/cover-drift.webp',
      previewImage: '/images/projects/photo-drift.webp',
      previewCaption: 'Plate 01 — Minimal radial session dial & ocean cadence',
      highlights: [
        'Quiet wave pacing replaces distracting tick counters',
        'Offline-ready lightweight layout for late-night study',
        'Monochrome palette tuned for low-glare reading',
      ],
      tone: 'dark',
      spineBg: '#1d4685',
      coverBg: '#1d4685',
      spineWidth: 52,
      heightScale: 0.95,
    },
    {
      id: 'prism',
      index: '08',
      title: 'PRISM',
      tagline: 'Optical refraction & monochrome shader sketches',
      year: '2024',
      category: 'Shader',
      description:
        'A curated sketchbook of light-dispersion studies, ray-hatched glass fragments, and halftone post-processing passes. Each sketch runs interactively in real time with lightweight uniforms and clean disposal.',
      stack: ['WebGL', 'GLSL', 'Three.js'],
      coverImage: '/images/projects/cover-prism.webp',
      previewImage: '/images/projects/photo-prism.webp',
      previewCaption: 'Plate 01 — Refraction node graph & halftone pass',
      highlights: [
        'Modular dispersion & refraction shader sketchbook',
        'Live uniform controls for glass index and halftone scale',
        'Lightweight GPU passes with graceful context fallback',
      ],
      tone: 'light',
      spineBg: '#c96f53',
      coverBg: '#c96f53',
      spineWidth: 58,
      heightScale: 0.98,
    },
  ],
  ctaLabel: "Let's Talk",
  ctaHref: 'mailto:hello@ankushsingh.dev',
};
