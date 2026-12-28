import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { PROJECTS_CONFIG, type ProjectBook } from '../config/projectsConfig';
import Magnet from './reactbits/Magnet';
import StarBorder from './reactbits/StarBorder';

interface ProjectsSectionProps {
  onBackToTop: () => void;
  reducedMotion: boolean;
  shelfReady?: boolean;
}

interface BookOrigin {
  dx: number;
  dy: number;
  scale: number;
}

const CENTER_STAGGER = [3, 4, 2, 5, 1, 6, 0, 7];

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function safeHttpsUrl(url?: string): string | null {
  if (!url || !url.startsWith('https://')) return null;
  return url;
}

function BookCoverArt({ book, size }: { book: ProjectBook; size: 'shelf' | 'spread' | 'plate' }) {
  return (
    <div
      className={`dot-book-cover dot-book-cover--${book.tone} dot-book-cover--${size}`}
      style={{ '--cover-bg': book.coverBg } as CSSProperties}
    >
      <div className="dot-book-cover__spine-shadow" aria-hidden="true" />
      <div className="dot-book-cover__frame" aria-hidden="true">
        <span className="dot-book-cover__kicker">
          {book.index} · {book.category}
        </span>
        <img
          src={book.coverImage}
          alt=""
          className="dot-book-cover__plate"
          loading="lazy"
          decoding="async"
        />
        <span className="dot-book-cover__title">{book.title}</span>
        <span className="dot-book-cover__year">{book.year}</span>
      </div>
    </div>
  );
}

function OverviewLeftPage({ book, active }: { book: ProjectBook; active: boolean }) {
  const liveHref = safeHttpsUrl(book.liveUrl);
  const repoHref = safeHttpsUrl(book.repoUrl);
  const tab = active ? 0 : -1;

  return (
    <div className="dot-page-inner">
      <div className="dot-page-running">
        <span>
          {book.index} · {book.category}
        </span>
        <span>{book.year}</span>
      </div>

      <div className="dot-page-main">
        <h3 id="dot-spread-title" className="dot-page-title">
          {book.title}
        </h3>
        <p className="dot-page-desc">{book.description}</p>

        <ul className="dot-page-stack" aria-label={`${book.title} tech stack`}>
          {book.stack.map((tech) => (
            <li key={tech} className="dot-page-tag">
              {tech}
            </li>
          ))}
        </ul>
      </div>

      <div className="dot-page-foot">
        <div className="dot-page-links">
          {liveHref ? (
            <a href={liveHref} target="_blank" rel="noopener noreferrer" tabIndex={tab} className="dot-page-btn">
              Live Demo ↗
            </a>
          ) : null}
          {repoHref ? (
            <a href={repoHref} target="_blank" rel="noopener noreferrer" tabIndex={tab} className="dot-page-btn dot-page-btn--ghost">
              Code ↗
            </a>
          ) : null}
          {!liveHref && !repoHref ? <span className="dot-page-soon">Links coming soon</span> : null}
        </div>
        <span className="dot-page-num">01</span>
      </div>
    </div>
  );
}

function PhotoRightPage({ book, active }: { book: ProjectBook; active: boolean }) {
  return (
    <div className="dot-page-inner">
      <div className="dot-page-running">
        <span>Preview Plate</span>
        <span>{book.year}</span>
      </div>

      <figure className="dot-page-figure">
        <div className="dot-page-photo-mat">
          <img
            src={book.previewImage}
            alt={active ? `${book.title} preview` : ''}
            className="dot-page-photo"
            decoding="async"
            draggable={false}
          />
        </div>
        <figcaption className="dot-page-caption">{book.previewCaption}</figcaption>
      </figure>

      <div className="dot-page-foot">
        <span className="dot-page-num">02</span>
        <span className="dot-page-hint" aria-hidden="true">
          Scroll or drag corner
        </span>
      </div>
    </div>
  );
}

function NotesLeftPage({ book }: { book: ProjectBook }) {
  return (
    <div className="dot-page-inner">
      <div className="dot-page-running">
        <span>Highlights · {book.title}</span>
        <span>No. {book.index}</span>
      </div>

      <div className="dot-page-main">
        <p className="dot-page-eyebrow">Engineering Notes</p>
        <h3 className="dot-page-subtitle">How it was built</h3>
        <ul className="dot-page-highlights">
          {book.highlights.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </div>

      <div className="dot-page-foot">
        <span className="dot-page-hint" aria-hidden="true">
          Scroll up or drag corner
        </span>
        <span className="dot-page-num">03</span>
      </div>
    </div>
  );
}

function EditionRightPage({ book }: { book: ProjectBook }) {
  return (
    <div className="dot-page-inner">
      <div className="dot-page-running">
        <span>Edition Cover</span>
        <span>{book.category}</span>
      </div>

      <div className="dot-page-plate-wrap">
        <div className="dot-page-mini-cover">
          <BookCoverArt book={book} size="plate" />
        </div>
        <p className="dot-page-caption">
          Archival edition · Set in Archivo &amp; Plus Jakarta Sans
        </p>
      </div>

      <div className="dot-page-foot">
        <span className="dot-page-num">04</span>
        <span className="dot-page-soon">End of chapter</span>
      </div>
    </div>
  );
}

export function ProjectsSection({
  onBackToTop,
  reducedMotion,
  shelfReady = true,
}: ProjectsSectionProps) {
  const books = PROJECTS_CONFIG.items;
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [openOrigin, setOpenOrigin] = useState<BookOrigin>({ dx: 0, dy: 80, scale: 0.36 });
  const [spreadPage, setSpreadPage] = useState<0 | 1>(0);
  const [isOpening, setIsOpening] = useState(false);

  const spreadOverlayRef = useRef<HTMLDivElement>(null);
  const openBookRef = useRef<HTMLElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const bookBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const lastOpenedRef = useRef<number | null>(null);

  // Continuous analog paper-flip state (0 = Spread 1, 1 = Spread 2) driven outside React renders
  const flipCurrentRef = useRef(0);
  const flipTargetRef = useRef(0);
  const flipVelRef = useRef(0);
  const flipLastTsRef = useRef(0);
  const flipRafRef = useRef(0);
  const dragRef = useRef<{ active: boolean; startX: number; startFlip: number; moved: boolean }>({
    active: false,
    startX: 0,
    startFlip: 0,
    moved: false,
  });

  const activeBook = activeIdx !== null ? books[activeIdx] : null;
  const openBook = openIdx !== null ? books[openIdx] : null;

  const commitFlipVars = useCallback((v: number, vel = 0) => {
    const el = openBookRef.current;
    if (!el) return;
    const clamped = clamp01(v);
    const soft = Math.max(-0.025, Math.min(1.025, v));
    const bend = Math.sin(clamped * Math.PI);
    const lag = Math.max(-1, Math.min(1, vel * 0.28));
    el.style.setProperty('--flip-p', soft.toFixed(4));
    el.style.setProperty('--flip-bend', bend.toFixed(4));
    el.style.setProperty('--flip-lag', lag.toFixed(4));
    el.style.setProperty('--flip-shade', bend.toFixed(3));
    const settled: 0 | 1 = clamped >= 0.5 ? 1 : 0;
    setSpreadPage((prev) => (prev === settled ? prev : settled));
  }, []);

  const scheduleFlipLoop = useCallback(() => {
    if (flipRafRef.current) return;
    flipLastTsRef.current = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.004, (now - flipLastTsRef.current) / 1000));
      flipLastTsRef.current = now;

      if (reducedMotion) {
        flipCurrentRef.current = flipTargetRef.current;
        flipVelRef.current = 0;
        commitFlipVars(flipCurrentRef.current, 0);
        flipRafRef.current = 0;
        return;
      }

      const p = flipCurrentRef.current;
      const target = flipTargetRef.current;
      const dragging = dragRef.current.active;
      // Soft underdamped spring + real gravity torque pulling past 90deg onto the opposite stack
      const stiffness = dragging ? 92 : 28;
      const damping = dragging ? 13 : 6.2;
      const gravity = dragging ? 0 : -Math.sin(clamp01(p) * Math.PI * 2) * 0.42;
      const accel = (target - p) * stiffness + gravity - flipVelRef.current * damping;

      flipVelRef.current += accel * dt;
      let next = p + flipVelRef.current * dt;

      // Tiny cushioned settle at the closed stacks instead of a hard brick stop
      if (next < -0.024) {
        next = -0.024;
        flipVelRef.current *= -0.18;
      } else if (next > 1.024) {
        next = 1.024;
        flipVelRef.current *= -0.18;
      }
      flipCurrentRef.current = next;

      if (Math.abs(target - next) < 0.0018 && Math.abs(flipVelRef.current) < 0.004) {
        flipCurrentRef.current = target;
        flipVelRef.current = 0;
        commitFlipVars(target, 0);
        flipRafRef.current = 0;
        return;
      }

      commitFlipVars(next, flipVelRef.current);
      flipRafRef.current = requestAnimationFrame(step);
    };
    flipRafRef.current = requestAnimationFrame(step);
  }, [commitFlipVars, reducedMotion]);

  const setFlipTarget = useCallback(
    (next: number) => {
      const clamped = clamp01(next);
      flipTargetRef.current = clamped;
      if (reducedMotion) {
        flipCurrentRef.current = clamped;
        flipVelRef.current = 0;
        commitFlipVars(clamped, 0);
        return;
      }
      scheduleFlipLoop();
    },
    [commitFlipVars, reducedMotion, scheduleFlipLoop]
  );

  const resetFlip = useCallback(() => {
    if (flipRafRef.current) {
      cancelAnimationFrame(flipRafRef.current);
      flipRafRef.current = 0;
    }
    flipCurrentRef.current = 0;
    flipTargetRef.current = 0;
    flipVelRef.current = 0;
    setSpreadPage(0);
    const el = openBookRef.current;
    if (!el) return;
    el.style.setProperty('--flip-p', '0');
    el.style.setProperty('--flip-bend', '0');
    el.style.setProperty('--flip-lag', '0');
    el.style.setProperty('--flip-shade', '0');
    el.style.setProperty('--hover-lift', '0');
    el.style.setProperty('--curl-r', '0px');
    el.style.setProperty('--curl-l', '0px');
  }, []);

  useEffect(() => {
    return () => {
      if (flipRafRef.current) cancelAnimationFrame(flipRafRef.current);
    };
  }, []);

  const stepActive = useCallback(
    (delta: number) => {
      setActiveIdx((prev) => {
        if (prev === null) return delta > 0 ? 0 : books.length - 1;
        return (prev + delta + books.length) % books.length;
      });
    },
    [books.length]
  );

  const handleOpen = useCallback(
    (idx: number) => {
      const btn = bookBtnRefs.current[idx];
      if (btn && !reducedMotion) {
        const rect = btn.getBoundingClientRect();
        const viewCx = window.innerWidth * 0.5;
        const viewCy = window.innerHeight * 0.5;
        const bookW = Math.min(window.innerWidth * 0.88, Math.min(window.innerHeight * 0.58, 510) * 1.5);
        const dx = Math.round(rect.left + rect.width * 0.5 - viewCx);
        const dy = Math.round(rect.top + rect.height * 0.5 - viewCy);
        const scale = Math.max(0.22, Math.min(0.65, (rect.width * 2) / Math.max(300, bookW)));
        setOpenOrigin({ dx, dy, scale });
      } else {
        setOpenOrigin({ dx: 0, dy: 0, scale: 1 });
      }
      resetFlip();
      setActiveIdx(idx);
      lastOpenedRef.current = idx;
      setIsOpening(!reducedMotion);
      setOpenIdx(idx);
    },
    [reducedMotion, resetFlip]
  );

  const handleClose = useCallback(() => {
    const restoreIdx = lastOpenedRef.current;
    resetFlip();
    setOpenIdx(null);
    setIsOpening(false);
    if (restoreIdx !== null) {
      window.requestAnimationFrame(() => {
        bookBtnRefs.current[restoreIdx]?.focus();
      });
    }
  }, [resetFlip]);

  const switchBook = useCallback(
    (delta: number) => {
      resetFlip();
      setOpenIdx((prev) => {
        if (prev === null) return null;
        const next = (prev + delta + books.length) % books.length;
        lastOpenedRef.current = next;
        setActiveIdx(next);
        setOpenOrigin({ dx: delta > 0 ? 120 : -120, dy: 28, scale: 0.72 });
        setIsOpening(!reducedMotion);
        return next;
      });
    },
    [books.length, reducedMotion, resetFlip]
  );

  useEffect(() => {
    if (openIdx !== null) closeBtnRef.current?.focus();
  }, [openIdx]);

  // Lock page scroll while a book is open and route wheel smoothly into paper flipping
  useEffect(() => {
    if (openIdx === null) return;

    const overlay = spreadOverlayRef.current;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (isOpening) return;
      const raw = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      // Add a gentle air impulse so scrolling floats the paper naturally with gravity
      flipVelRef.current += Math.max(-1.6, Math.min(1.6, raw * 0.0065));
      setFlipTarget(flipTargetRef.current + raw * 0.0019);
    };

    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
      if (e.key === 'ArrowRight') {
        if (flipTargetRef.current < 0.5) setFlipTarget(1);
        else switchBook(1);
      }
      if (e.key === 'ArrowLeft') {
        if (flipTargetRef.current > 0.5) setFlipTarget(0);
        else switchBook(-1);
      }
    };

    overlay?.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      overlay?.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [handleClose, isOpening, openIdx, setFlipTarget, switchBook]);

  // Smooth corner dog-ear curl tracking cursor proximity over the open book
  const onBookPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const el = openBookRef.current;
    if (!el || isOpening || reducedMotion) return;

    if (dragRef.current.active) {
      const rect = el.getBoundingClientRect();
      const deltaX = dragRef.current.startX - e.clientX;
      if (Math.abs(deltaX) > 4) dragRef.current.moved = true;
      setFlipTarget(dragRef.current.startFlip + deltaX / Math.max(220, rect.width * 0.65));
      return;
    }

    const rect = el.getBoundingClientRect();
    const lx = (e.clientX - rect.left) / Math.max(1, rect.width);
    const ly = (e.clientY - rect.top) / Math.max(1, rect.height);

    // Subtle lift & loose sheet breath as cursor hovers the page; corner curls deeper near bottom
    if (flipCurrentRef.current < 0.45 && lx > 0.5) {
      const cornerNear = clamp01(1 - Math.hypot((1 - lx) * 1.4, (1 - ly) * 1.25));
      const size = Math.round(24 + cornerNear * 50);
      el.style.setProperty('--curl-r', `${size}px`);
      el.style.setProperty('--curl-l', '0px');
      el.style.setProperty('--hover-lift', (0.25 + cornerNear * 0.75).toFixed(2));
    } else if (flipCurrentRef.current > 0.55 && lx < 0.5) {
      const cornerNear = clamp01(1 - Math.hypot(lx * 1.4, (1 - ly) * 1.25));
      const size = Math.round(24 + cornerNear * 50);
      el.style.setProperty('--curl-l', `${size}px`);
      el.style.setProperty('--curl-r', '0px');
      el.style.setProperty('--hover-lift', (-(0.25 + cornerNear * 0.75)).toFixed(2));
    } else {
      el.style.setProperty('--curl-r', '0px');
      el.style.setProperty('--curl-l', '0px');
      el.style.setProperty('--hover-lift', '0');
    }
  };

  const onBookPointerLeave = () => {
    if (dragRef.current.active) return;
    const el = openBookRef.current;
    if (!el) return;
    el.style.setProperty('--curl-r', '0px');
    el.style.setProperty('--curl-l', '0px');
    el.style.setProperty('--hover-lift', '0');
  };

  const onBookPointerDown = (e: ReactPointerEvent<HTMLElement>) => {
    if (isOpening || e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest('a, button:not(.dot-page-curl)')) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startFlip: flipCurrentRef.current,
      moved: false,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onBookPointerUp = (e: ReactPointerEvent<HTMLElement>) => {
    if (!dragRef.current.active) return;
    const wasMoved = dragRef.current.moved;
    dragRef.current.active = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    if (wasMoved) {
      // Snap cleanly to the page side closest to release direction
      const snap = flipCurrentRef.current > dragRef.current.startFlip
        ? flipCurrentRef.current > 0.24 ? 1 : 0
        : flipCurrentRef.current < 0.76 ? 0 : 1;
      setFlipTarget(snap);
    }
  };

  const onBookKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = (idx + 1) % books.length;
      setActiveIdx(next);
      bookBtnRefs.current[next]?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = (idx - 1 + books.length) % books.length;
      setActiveIdx(next);
      bookBtnRefs.current[next]?.focus();
    }
  };

  return (
    <section
      id="projects"
      className={`dot-projects ${reducedMotion ? 'dot-projects--static' : ''} ${shelfReady ? 'dot-projects--ready' : ''} ${openBook ? 'dot-projects--open' : ''}`}
      aria-labelledby="projects-heading"
    >
      <div className="dot-projects__inner">
        <h2
          id="projects-heading"
          className={`dot-projects__title ${reducedMotion ? '' : 'sr-only'}`}
        >
          {PROJECTS_CONFIG.title}
        </h2>

        <div className="dot-shelf-stage" aria-hidden={openBook ? true : undefined}>
          <div
            className="dot-shelf"
            role="list"
            aria-label="Project bookshelf — hover to pull a book, click to open"
            onMouseLeave={() => setActiveIdx(null)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setActiveIdx(null);
              }
            }}
          >
            {books.map((book, idx) => {
              const hasActive = shelfReady && activeIdx !== null;
              const isActive = hasActive && idx === activeIdx;
              const isLeft = hasActive && idx < activeIdx;
              const isRight = hasActive && idx > activeIdx;
              const liveState = isActive ? 'is-active' : isLeft ? 'is-left' : isRight ? 'is-right' : '';
              const rank = Math.max(0, CENTER_STAGGER.indexOf(idx));
              const slotStyle = {
                '--b-start': (rank * 0.08).toFixed(2),
                '--b-fan-x': `${((idx - 3.5) * 28).toFixed(0)}px`,
                '--b-tilt-y': `${((idx - 3.5) * -14).toFixed(1)}deg`,
                '--b-lean': `${((idx - 3.5) * 2.4).toFixed(1)}deg`,
              } as CSSProperties;
              const style = {
                '--spine-bg': book.spineBg,
                '--cover-bg': book.coverBg,
                '--spine-w': `${book.spineWidth}px`,
                '--book-h-scale': book.heightScale,
              } as CSSProperties;

              return (
                <div key={book.id} role="listitem" style={slotStyle} className={`dot-book-slot ${liveState}`}>
                  <button
                    ref={(el) => {
                      bookBtnRefs.current[idx] = el;
                    }}
                    type="button"
                    style={style}
                    className={`dot-book dot-book--${book.tone} ${isActive ? 'dot-book--pulled' : ''}`}
                    aria-label={`${book.title} — ${book.tagline}. Press Enter to open project details.`}
                    aria-expanded={openIdx === idx}
                    tabIndex={openBook ? -1 : 0}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onFocus={() => setActiveIdx(idx)}
                    onKeyDown={(e) => onBookKeyDown(e, idx)}
                    onClick={() => handleOpen(idx)}
                  >
                    <span className="dot-book__spine" aria-hidden="true">
                      <span className="dot-book__spine-band dot-book__spine-band--top" />
                      <span className="dot-book__spine-num">{book.index}</span>
                      <span className="dot-book__spine-title">{book.title}</span>
                      <span className="dot-book__spine-year">&apos;{book.year.slice(-2)}</span>
                      <span className="dot-book__spine-band dot-book__spine-band--bot" />
                    </span>

                    <span className="dot-book__front" aria-hidden="true">
                      <BookCoverArt book={book} size="shelf" />
                      <span className="dot-book__open-chip">Open</span>
                    </span>
                  </button>
                </div>
              );
            })}
          </div>

          <div className="dot-shelf__plinth" aria-hidden="true" />

          <div className="dot-shelf__caption">
            <h3 className="dot-shelf__active-title">
              {activeBook ? activeBook.title : 'Select a Project'}
            </h3>
            <div className="dot-shelf__nav-row">
              <button
                type="button"
                className="dot-shelf__arrow"
                aria-label="Previous project"
                tabIndex={openBook ? -1 : 0}
                onClick={() => stepActive(-1)}
              >
                ←
              </button>
              <p className="dot-shelf__active-meta">
                <span>
                  {activeBook ? activeBook.tagline : 'Hover a spine to pull it out, click to open'}
                </span>
                <span className="dot-shelf__active-year">
                  {activeBook ? activeBook.year : `${String(books.length).padStart(2, '0')} Volumes`}
                </span>
              </p>
              <button
                type="button"
                className="dot-shelf__arrow"
                aria-label="Next project"
                tabIndex={openBook ? -1 : 0}
                onClick={() => stepActive(1)}
              >
                →
              </button>
            </div>
          </div>
        </div>

        {/* Real 3D hardcover book lifting off the shelf, opening, and continuously flipping with cursor/wheel */}
        {openBook ? (
          <div
            ref={spreadOverlayRef}
            className="dot-spread"
            role="dialog"
            aria-modal="false"
            aria-labelledby="dot-spread-title"
          >
            <button
              ref={closeBtnRef}
              type="button"
              className="dot-spread__close"
              onClick={handleClose}
            >
              Close ✕
            </button>

            <div className="dot-spread__wrap">
              <article
                ref={openBookRef}
                key={openBook.id}
                className={`dot-open-book dot-open-book--${openBook.tone} ${isOpening ? 'dot-open-book--opening' : ''} ${spreadPage === 1 ? 'dot-open-book--page2' : ''}`}
                style={
                  {
                    '--book-board': openBook.spineBg,
                    '--origin-x': `${openOrigin.dx}px`,
                    '--origin-y': `${openOrigin.dy}px`,
                    '--origin-scale': openOrigin.scale.toFixed(3),
                    '--flip-p': '0',
                    '--flip-bend': '0',
                    '--flip-lag': '0',
                    '--flip-shade': '0',
                    '--hover-lift': '0',
                    '--curl-r': '0px',
                    '--curl-l': '0px',
                  } as CSSProperties
                }
                onPointerMove={onBookPointerMove}
                onPointerLeave={onBookPointerLeave}
                onPointerDown={onBookPointerDown}
                onPointerUp={onBookPointerUp}
                onPointerCancel={onBookPointerUp}
              >
                {/* Permanent base left page: Spread 1 (01 Overview) */}
                <div
                  className="dot-open-book__page dot-open-book__page--left"
                  aria-hidden={spreadPage === 1 ? true : undefined}
                >
                  <OverviewLeftPage book={openBook} active={spreadPage === 0} />
                </div>

                {/* Permanent base right page: Spread 2 (04 Edition Cover) */}
                <div
                  className="dot-open-book__page dot-open-book__page--right"
                  aria-hidden={spreadPage === 0 ? true : undefined}
                >
                  <EditionRightPage book={openBook} />
                </div>

                {/* Center spine valley crease + floating shadow cast onto pages beneath the leaf */}
                <div className="dot-open-book__gutter" aria-hidden="true" />
                <div className="dot-open-book__cast-shadow" aria-hidden="true" />

                {/* Permanent double-sided hinged 3D paper leaf driven smoothly by --flip-p (0 -> 1) */}
                <div className="dot-paper-leaf" aria-hidden={isOpening ? true : undefined}>
                  <div
                    className="dot-flip-leaf__face dot-flip-leaf__face--front dot-open-book__page dot-open-book__page--right"
                    aria-hidden={spreadPage === 1 ? true : undefined}
                  >
                    <PhotoRightPage book={openBook} active={spreadPage === 0} />
                  </div>
                  <div
                    className="dot-flip-leaf__face dot-flip-leaf__face--back dot-open-book__page dot-open-book__page--left"
                    aria-hidden={spreadPage === 0 ? true : undefined}
                  >
                    <NotesLeftPage book={openBook} />
                  </div>
                </div>

                {/* Interactive bottom dog-ear corners folding up on hover */}
                {!isOpening && spreadPage === 0 ? (
                  <button
                    type="button"
                    className="dot-page-curl dot-page-curl--right"
                    aria-label="Fold corner or scroll to turn to next page"
                    onClick={() => setFlipTarget(1)}
                  />
                ) : null}
                {!isOpening && spreadPage === 1 ? (
                  <button
                    type="button"
                    className="dot-page-curl dot-page-curl--left"
                    aria-label="Fold corner or scroll up to turn to previous page"
                    onClick={() => setFlipTarget(0)}
                  />
                ) : null}

                {/* Hardcover front board: swings open right after the book finishes lifting from the shelf */}
                {isOpening ? (
                  <div
                    className="dot-flip-leaf dot-flip-leaf--cover"
                    aria-hidden="true"
                    onAnimationEnd={(e) => {
                      if (e.animationName === 'bookCoverOpen') setIsOpening(false);
                    }}
                  >
                    <div className="dot-flip-leaf__face dot-flip-leaf__face--front">
                      <BookCoverArt book={openBook} size="spread" />
                    </div>
                    <div className="dot-flip-leaf__face dot-flip-leaf__face--back dot-open-book__endpaper" />
                  </div>
                ) : null}
              </article>

              <div className="dot-spread__bar">
                <button
                  type="button"
                  className="dot-spread__nav-btn"
                  aria-label="Open previous project"
                  onClick={() => switchBook(-1)}
                >
                  ← Prev Book
                </button>
                <span className="dot-spread__pages-label">
                  Spread {spreadPage + 1} / 2 · Scroll or drag page
                </span>
                <button
                  type="button"
                  className="dot-spread__nav-btn"
                  aria-label="Open next project"
                  onClick={() => switchBook(1)}
                >
                  Next Book →
                </button>
              </div>
            </div>
          </div>
        ) : null}

        <div className="dot-projects__bottom">
          <span className="dot-projects__counter" aria-hidden="true">
            {openIdx !== null
              ? `${String(openIdx + 1).padStart(2, '0')} / ${String(books.length).padStart(2, '0')}`
              : activeIdx !== null
                ? `${String(activeIdx + 1).padStart(2, '0')} / ${String(books.length).padStart(2, '0')}`
                : `${String(books.length).padStart(2, '0')} Books`}
          </span>

          <div className="dot-projects__actions">
            <Magnet padding={36} magnetStrength={0.3} maxOffset={10} disabled={reducedMotion}>
              <StarBorder
                as="a"
                href={PROJECTS_CONFIG.ctaHref}
                className="dot-projects__cta-rb"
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
                {PROJECTS_CONFIG.ctaLabel} ↗
              </StarBorder>
            </Magnet>
            <Magnet padding={30} magnetStrength={0.28} maxOffset={8} disabled={reducedMotion}>
              <button
                type="button"
                className="dot-projects__top-btn"
                onClick={onBackToTop}
              >
                Back to Top ↑
              </button>
            </Magnet>
          </div>
        </div>
      </div>
    </section>
  );
}
