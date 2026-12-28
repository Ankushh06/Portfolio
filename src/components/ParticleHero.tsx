import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { HERO_CONFIG } from '../config/heroConfig';
import { PROJECTS_CONFIG } from '../config/projectsConfig';
import { ProjectsSection } from './ProjectsSection';
import { ParticlePortraitCanvas } from './ParticlePortraitCanvas';
import { PullChain } from './PullChain';
import ShinyText from './reactbits/ShinyText';
import Magnet from './reactbits/Magnet';
import StarBorder from './reactbits/StarBorder';

type IntroPhase = 'symbol' | 'name' | 'morph' | 'settled';

interface ParticleHeroProps {
  reducedMotion: boolean;
}

const INTRO_NAME = 'ANKU$H';
const DOLLAR_INDEX = 4;
const TARGET_WORD = HERO_CONFIG.headline.fullText;
const PROJECTS_TARGET = PROJECTS_CONFIG.title;
const JUMBLE_GLYPHS = 'ABCDEFGHKNOPQRSTUVXYZ$#';

const SYMBOL_END_MS = 520;
const MORPH_START_MS = 1520;
const MORPH_STEP_MS = 110;
const MORPH_SCRAMBLE_MS = 350;
const MORPH_TICK_MS = 70;
const SETTLE_MS =
  MORPH_START_MS + (TARGET_WORD.length - 1) * MORPH_STEP_MS + MORPH_SCRAMBLE_MS + 220;

const MORPH_SLOTS = TARGET_WORD.split('').map((from, idx) => ({
  from,
  to: PROJECTS_TARGET[idx] ?? '',
  start: 0.1 + idx * 0.024,
  end: 0.24 + idx * 0.024,
}));

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function ParticleHero({ reducedMotion }: ParticleHeroProps) {
  const [phase, setPhase] = useState<IntroPhase>(() => (reducedMotion ? 'settled' : 'symbol'));
  const [morphElapsed, setMorphElapsed] = useState(0);
  const [replayNonce, setReplayNonce] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<'home' | 'projects'>('home');
  const [shelfReady, setShelfReady] = useState(reducedMotion);
  const [bookOpen, setBookOpen] = useState(false);
  const [daylight, setDaylight] = useState(false);

  useEffect(() => {
    document.documentElement.toggleAttribute('data-daylight', daylight);
    return () => {
      document.documentElement.removeAttribute('data-daylight');
    };
  }, [daylight]);

  const trackRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const morphWordRef = useRef<HTMLDivElement>(null);
  const morphFaceRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const morphSizerRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const morphSlotRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (reducedMotion) return;
    const timers = [
      window.setTimeout(() => setPhase('name'), SYMBOL_END_MS),
      window.setTimeout(() => {
        setMorphElapsed(0);
        setPhase('morph');
      }, MORPH_START_MS),
      window.setTimeout(() => setPhase('settled'), SETTLE_MS),
    ];
    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
  }, [reducedMotion, replayNonce]);

  useEffect(() => {
    if (reducedMotion || phase !== 'morph') return;
    let tick = 0;
    const id = window.setInterval(() => {
      tick += 1;
      setMorphElapsed(tick * MORPH_TICK_MS);
    }, MORPH_TICK_MS);
    return () => window.clearInterval(id);
  }, [phase, reducedMotion]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const isSettled = phase === 'settled' || reducedMotion;

  // Imperative rAF scroll sync: updates CSS vars, glyph morph & transform with zero React re-renders
  useEffect(() => {
    if (reducedMotion || !isSettled) return;
    const track = trackRef.current;
    if (!track) return;

    let rafId = 0;
    let cachedWordW = 0;
    let cachedW = window.innerWidth;
    let cachedH = window.innerHeight;
    let lastActive: 'home' | 'projects' = 'home';
    let lastShelfReady = false;
    let lastP = -1;
    const lastFace: string[] = [];
    const lastSizer: string[] = [];
    const lastOp: string[] = [];
    const lastRot: string[] = [];

    const measure = () => {
      cachedW = window.innerWidth;
      cachedH = window.innerHeight;
      cachedWordW = morphWordRef.current?.offsetWidth ?? cachedW * 0.72;
    };

    const applyProgress = () => {
      rafId = 0;
      const maxScroll = Math.max(1, track.offsetHeight - cachedH);
      const p = clamp01((window.scrollY - track.offsetTop) / maxScroll);
      if (Math.abs(p - lastP) < 0.0004) return;
      lastP = p;
      scrollProgressRef.current = p;

      track.style.setProperty('--scroll-p', p.toFixed(4));
      const plinthP = smoothstep(0.42, 0.54, p);
      const booksP = clamp01((p - 0.46) / 0.24);
      const captionP = smoothstep(0.68, 0.8, p);
      track.style.setProperty('--plinth-p', plinthP.toFixed(4));
      track.style.setProperty('--books-p', booksP.toFixed(4));
      track.style.setProperty('--caption-p', captionP.toFixed(4));
      track.style.setProperty('--projects-op', smoothstep(0.42, 0.48, p).toFixed(4));

      track.classList.toggle('dot-track--scrolling', p > 0.015);
      track.classList.toggle('dot-track--projects', p >= 0.42);

      const nextActive: 'home' | 'projects' = p >= 0.42 ? 'projects' : 'home';
      if (nextActive !== lastActive) {
        lastActive = nextActive;
        setActiveSection(nextActive);
        // Turn the light back off when leaving Projects back to the Hero screen
        if (nextActive === 'home') setDaylight(false);
      }

      const nextShelfReady = p >= 0.7;
      if (nextShelfReady !== lastShelfReady) {
        lastShelfReady = nextShelfReady;
        setShelfReady(nextShelfReady);
      }

      // Hold PORTFOLIO->PROJECTS center-stage while letters flip, then glide smoothly to top-left header
      const morphEl = morphWordRef.current;
      if (morphEl) {
        const liftEase = smoothstep(0.06, 0.22, p);
        const moveEase = smoothstep(0.36, 0.56, p);
        const isCompact = cachedW <= 900;
        const targetScale = isCompact ? 0.54 : 0.36;
        const scale = 1 + (targetScale - 1) * moveEase;

        const heroY = cachedH * (cachedW <= 720 ? 0.78 : 0.81);
        const centerStageY = cachedH * 0.5;
        const targetY = isCompact ? Math.max(76, cachedH * 0.115) : Math.max(108, Math.min(cachedH * 0.165, 146));
        const midY = heroY + (centerStageY - heroY) * liftEase;
        const finalY = midY + (targetY - midY) * moveEase;
        const dy = finalY - heroY;

        let dx = 0;
        if (!isCompact) {
          const padX = Math.max(24, Math.min(cachedW * 0.06, 92));
          const targetCenterX = padX + cachedWordW * targetScale * 0.5;
          dx = (targetCenterX - cachedW * 0.5) * moveEase;
        }
        morphEl.style.transform = `translate3d(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${dy.toFixed(1)}px), 0) scale(${scale.toFixed(4)})`;
      }

      // Reversible 3D split-flap letter roll converting PORTFOLIO -> PROJECTS cleanly
      for (let i = 0; i < MORPH_SLOTS.length; i++) {
        const slot = MORPH_SLOTS[i];
        const face = morphFaceRefs.current[i];
        const sizer = morphSizerRefs.current[i];
        const wrap = morphSlotRefs.current[i];
        if (!face || !sizer || !wrap) continue;

        let nextFace: string;
        let nextSizer: string;
        let nextOp: string;
        let nextRot: string;

        if (p < slot.start) {
          nextFace = slot.from;
          nextSizer = slot.from;
          nextOp = '1';
          nextRot = 'perspective(700px) rotateX(0deg)';
        } else if (p < slot.end) {
          const localU = (p - slot.start) / (slot.end - slot.start);
          if (slot.to === '') {
            nextFace = slot.from;
            nextSizer = slot.from;
            nextOp = (1 - localU).toFixed(2);
            nextRot = `perspective(700px) rotateX(${(localU * 90).toFixed(1)}deg) scale(${(1 - localU * 0.35).toFixed(2)})`;
          } else if (localU < 0.5) {
            const flipT = localU * 2;
            const flick = flipT > 0.35 && flipT < 0.7 ? JUMBLE_GLYPHS[(i * 7 + Math.floor(flipT * 6)) % JUMBLE_GLYPHS.length] : slot.from;
            nextFace = flick;
            nextSizer = slot.from;
            nextOp = (1 - flipT * 0.28).toFixed(2);
            nextRot = `perspective(700px) rotateX(${(flipT * 90).toFixed(1)}deg)`;
          } else {
            const flipT = (localU - 0.5) * 2;
            nextFace = slot.to;
            nextSizer = slot.to;
            nextOp = (0.72 + flipT * 0.28).toFixed(2);
            nextRot = `perspective(700px) rotateX(${(-90 + flipT * 90).toFixed(1)}deg)`;
          }
        } else {
          const finalCh = slot.to === ' ' ? '\u00A0' : slot.to;
          nextFace = finalCh;
          nextSizer = finalCh;
          nextOp = slot.to === '' ? '0' : '1';
          nextRot = 'perspective(700px) rotateX(0deg)';
        }

        if (lastFace[i] !== nextFace) {
          lastFace[i] = nextFace;
          face.textContent = nextFace;
        }
        if (lastSizer[i] !== nextSizer) {
          lastSizer[i] = nextSizer;
          sizer.textContent = nextSizer;
        }
        if (lastOp[i] !== nextOp) {
          lastOp[i] = nextOp;
          wrap.style.opacity = nextOp;
        }
        if (lastRot[i] !== nextRot) {
          lastRot[i] = nextRot;
          face.style.transform = `translateX(-50%) ${nextRot}`;
        }
      }
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(applyProgress);
    };

    const onResize = () => {
      measure();
      schedule();
    };

    measure();
    applyProgress();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', onResize);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', onResize);
    };
  }, [isSettled, reducedMotion]);

  const handleReplay = useCallback(() => {
    if (reducedMotion) return;
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'auto' });
    scrollProgressRef.current = 0;
    setActiveSection('home');
    setDaylight(false);
    setPhase('symbol');
    setMorphElapsed(0);
    setReplayNonce((n) => n + 1);
  }, [reducedMotion]);

  const scrollToSection = useCallback((section: 'home' | 'projects') => {
    const track = trackRef.current;
    if (section === 'home') {
      if (window.scrollY < 40) {
        handleReplay();
      } else {
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      }
      return;
    }
    if (reducedMotion) {
      document.getElementById('projects')?.scrollIntoView({ behavior: 'auto' });
      return;
    }
    if (track) {
      const targetTop = track.offsetTop + Math.max(0, track.offsetHeight - window.innerHeight) * 0.88;
      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    }
  }, [handleReplay, reducedMotion]);

  const tickIndex = Math.floor(morphElapsed / MORPH_TICK_MS);

  const navHeader = (
    <header className={`dot-nav ${isSettled ? 'dot-nav--visible' : ''}`}>
      <a
        href="#home"
        className="dot-brand"
        onClick={(e) => {
          e.preventDefault();
          scrollToSection('home');
        }}
      >
        {HERO_CONFIG.labels.name}
      </a>

      <nav aria-label="Primary navigation">
        <button
          type="button"
          className="dot-menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="dot-nav-list"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>

        <ul id="dot-nav-list" className={`dot-nav__links ${menuOpen ? 'dot-nav__links--open' : ''}`}>
          {HERO_CONFIG.navItems.map((item) => {
            const isHome = item.href === '#home';
            const isProjects = item.href === '#projects';
            const isActive =
              (isHome && activeSection === 'home') || (isProjects && activeSection === 'projects');
            return (
              <li key={item.href}>
                <a
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`dot-nav__link ${isActive ? 'dot-nav__link--active' : ''}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setMenuOpen(false);
                    if (isHome) scrollToSection('home');
                    if (isProjects) scrollToSection('projects');
                  }}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );

  const stageContent = (
    <div id="home" className={`dot-hero dot-hero--${phase}`}>
      {/* Soft monochrome radial charcoal studio glow behind the dot portrait */}
      <div className="dot-hero__spotlight" aria-hidden="true" />

      {/* Interactive halftone stipple portrait assembling & morphing across Hero -> About */}
      <ParticlePortraitCanvas
        imageUrl="/images/ankush-portrait.webp?v=2"
        assemble={isSettled}
        replayNonce={replayNonce}
        reducedMotion={reducedMotion}
        scrollProgressRef={scrollProgressRef}
      />

      {/* Center cinematic sequence: $ -> ANKU$H -> letter jumble -> PORTFOLIO */}
      <div className="dot-stage">
        <div
          className={`dot-wordmark-wrap ${isSettled ? 'dot-wordmark-wrap--settled' : 'dot-wordmark-wrap--entering'}`}
        >
          <h1
            className={`dot-wordmark dot-wordmark--${isSettled ? 'final' : phase}`}
            aria-label={TARGET_WORD}
          >
            {!isSettled && phase === 'symbol' ? (
              <span key={`sym-${replayNonce}`} className="dot-glyph dot-glyph--seed" aria-hidden="true">
                $
              </span>
            ) : null}

            {!isSettled && phase === 'name'
              ? INTRO_NAME.split('').map((ch, idx) => {
                const isDollar = idx === DOLLAR_INDEX;
                const dist = Math.abs(idx - DOLLAR_INDEX);
                const style = {
                  '--emerge-x': `${(2.5 - idx) * 0.78}em`,
                  animationDelay: isDollar ? '0s' : `${dist * 0.055}s`,
                } as CSSProperties;
                return (
                  <span
                    key={`name-${replayNonce}-${idx}`}
                    className={`dot-glyph ${isDollar ? 'dot-glyph--dollar-slide' : 'dot-glyph--emerge'}`}
                    style={style}
                    aria-hidden="true"
                  >
                    {ch}
                  </span>
                );
              })
              : null}

            {!isSettled && phase === 'morph'
              ? TARGET_WORD.split('').map((endChar, idx) => {
                const startChar = INTRO_NAME[idx] ?? '';
                const slotStart = idx * MORPH_STEP_MS;
                const slotEnd = slotStart + MORPH_SCRAMBLE_MS;

                if (morphElapsed < slotStart) {
                  if (!startChar) return null;
                  return (
                    <span
                      key={`morph-${replayNonce}-${idx}`}
                      className="dot-glyph-slot dot-glyph-slot--idle"
                      aria-hidden="true"
                    >
                      <span className="dot-glyph-sizer">{startChar}</span>
                      <span className="dot-glyph dot-glyph-face">{startChar}</span>
                    </span>
                  );
                }

                const isScrambling = morphElapsed < slotEnd;
                const displayChar = isScrambling
                  ? JUMBLE_GLYPHS[(tickIndex * 7 + idx * 13 + replayNonce * 3) % JUMBLE_GLYPHS.length]
                  : endChar;

                return (
                  <span
                    key={`morph-${replayNonce}-${idx}`}
                    className={`dot-glyph-slot ${isScrambling ? 'dot-glyph-slot--scrambling' : 'dot-glyph-slot--locked'} ${!startChar ? 'dot-glyph-slot--extra' : ''}`}
                    aria-hidden="true"
                  >
                    <span className="dot-glyph-sizer">{endChar}</span>
                    <span className="dot-glyph dot-glyph-face">{displayChar}</span>
                  </span>
                );
              })
              : null}

            {isSettled ? TARGET_WORD : null}
          </h1>

          <div className={`dot-subrow ${isSettled ? 'dot-subrow--visible' : ''}`}>
            <p className="dot-role">
              <ShinyText
                color={daylight ? '#11151d' : '#dbe2ee'}
                shineColor={daylight ? '#6a7485' : '#ffffff'}
                speed={4.2}
                delay={1.4}
                shineWidth={34}
                glow={0.14}
                disabled={reducedMotion}
              >
                <strong>Creative</strong> <em>Developer</em>
              </ShinyText>
            </p>

            <div className="dot-actions">
              <Magnet padding={36} magnetStrength={0.34} maxOffset={9} disabled={reducedMotion}>
                <button
                  type="button"
                  className="dot-replay-btn"
                  aria-label="Replay dot formation animation"
                  onClick={handleReplay}
                >
                  ↻
                </button>
              </Magnet>
              <Magnet padding={36} magnetStrength={0.3} maxOffset={10} disabled={reducedMotion}>
                <StarBorder
                  as="a"
                  href={(() => {
                    const raw = HERO_CONFIG.socials.find((s) => s.label === 'Email')?.href ?? '';
                    return raw.startsWith('mailto:') ? raw : 'mailto:hello@ankushsingh.dev';
                  })()}
                  className="dot-contact-pill dot-contact-pill--rb"
                  color="#ffffff"
                  trailColor="#cfd8e8"
                  backgroundColor="rgba(14, 18, 26, 0.86)"
                  textColor="#ffffff"
                  borderColor="rgba(243, 245, 248, 0.28)"
                  duration={3.8}
                  thickness={1}
                  radius={999}
                  stars={2}
                  glow={0.85}
                  hover="lap"
                  clickPulse
                >
                  Contact
                </StarBorder>
              </Magnet>
            </div>
          </div>
        </div>

        {!reducedMotion && isSettled ? (
          <p className="dot-scroll-cue" aria-hidden="true">
            Scroll to explore ↓
          </p>
        ) : null}
      </div>

      {/* Scroll-linked wordmark layer sits outside .dot-stage so it stays above the Projects wall */}
      {!reducedMotion && isSettled ? (
        <div
          ref={morphWordRef}
          className={`dot-wordmark dot-morph-wordmark ${bookOpen ? 'dot-morph-wordmark--hidden' : ''}`}
          aria-hidden="true"
        >
          {MORPH_SLOTS.map((slot, idx) => (
            <span
              key={`scroll-morph-${idx}`}
              ref={(el) => {
                morphSlotRefs.current[idx] = el;
              }}
              className="dot-glyph-slot"
            >
              <span
                ref={(el) => {
                  morphSizerRefs.current[idx] = el;
                }}
                className="dot-glyph-sizer"
              >
                {slot.from}
              </span>
              <span
                ref={(el) => {
                  morphFaceRefs.current[idx] = el;
                }}
                className="dot-glyph dot-glyph-face"
              >
                {slot.from}
              </span>
            </span>
          ))}
        </div>
      ) : null}

      {!reducedMotion ? (
        <ProjectsSection
          reducedMotion={false}
          shelfReady={shelfReady}
          onOpenChange={setBookOpen}
        />
      ) : null}
    </div>
  );

  if (reducedMotion) {
    return (
      <>
        {navHeader}
        <PullChain
          visible
          daylight={daylight}
          reducedMotion
          onToggle={() => setDaylight((prev) => !prev)}
        />
        <main>
          {stageContent}
          <ProjectsSection reducedMotion shelfReady onOpenChange={setBookOpen} />
        </main>
      </>
    );
  }

  return (
    <>
      {navHeader}
      <PullChain
        visible={activeSection === 'projects'}
        daylight={daylight}
        reducedMotion={false}
        onToggle={() => setDaylight((prev) => !prev)}
      />
      <main ref={trackRef} className="dot-scroll-track">
        <div className="dot-sticky-stage">{stageContent}</div>
      </main>
    </>
  );
}
