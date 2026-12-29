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

interface ProjectsSectionProps {
  reducedMotion: boolean;
  shelfReady?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface BookOrigin {
  dx: number;
  dy: number;
  scale: number;
  spineW: number;
  tilt: number;
  leanDx: number;
  leanDy: number;
}

const CENTER_STAGGER = [3, 4, 2, 5, 1, 6, 0, 7];
const STRIP_COUNT = 6;
const STRIP_WEIGHTS = [0, 0.14, 0.22, 0.24, 0.22, 0.18];

function smoothstep01(v: number): number {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
}

function isCompactViewport(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(max-width: 900px)').matches)
  );
}

interface StripRefs {
  node: HTMLDivElement | null;
  shadeFront: HTMLSpanElement | null;
  shadeBack: HTMLSpanElement | null;
}

function CurvedPageStrip({
  idx,
  book,
  onRegister,
}: {
  idx: number;
  book: ProjectBook;
  onRegister: (idx: number, field: keyof StripRefs, el: HTMLDivElement | HTMLSpanElement | null) => void;
}) {
  return (
    <div
      ref={(el) => onRegister(idx, 'node', el)}
      className={`dot-curl-strip ${idx === 0 ? 'dot-curl-strip--root' : 'dot-curl-strip--child'}`}
    >
      <div className="dot-curl-strip__face dot-curl-strip__face--front">
        <div
          className="dot-curl-strip__slice dot-open-book__page dot-open-book__page--right"
          style={{ left: `${-idx * 100}%` }}
        >
          <PhotoRightPage book={book} active={false} />
        </div>
        <span
          ref={(el) => onRegister(idx, 'shadeFront', el)}
          className="dot-curl-strip__shade"
        />
      </div>

      <div className="dot-curl-strip__face dot-curl-strip__face--back">
        <div
          className="dot-curl-strip__slice dot-open-book__page dot-open-book__page--left"
          style={{ left: `${-(STRIP_COUNT - 1 - idx) * 100}%` }}
        >
          <NotesLeftPage book={book} />
        </div>
        <span
          ref={(el) => onRegister(idx, 'shadeBack', el)}
          className="dot-curl-strip__shade"
        />
      </div>

      {idx + 1 < STRIP_COUNT ? (
        <CurvedPageStrip idx={idx + 1} book={book} onRegister={onRegister} />
      ) : null}
    </div>
  );
}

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

function OverviewLeftPage({ book, active, showId = true }: { book: ProjectBook; active: boolean; showId?: boolean }) {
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
        <h3 id={showId ? 'dot-spread-title' : undefined} className="dot-page-title">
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

function ShelfBookSlot({
  book,
  idx,
  isActive,
  isLeft,
  isRight,
  openIdx,
  openOpen,
  isAway,
  onRegister,
  onActivate,
  onKeyDown,
  onOpen,
}: {
  book: ProjectBook;
  idx: number;
  isActive: boolean;
  isLeft: boolean;
  isRight: boolean;
  openIdx: number | null;
  openOpen: boolean;
  isAway: boolean;
  onRegister: (idx: number, el: HTMLButtonElement | null) => void;
  onActivate: (idx: number) => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>, idx: number) => void;
  onOpen: (idx: number) => void;
}) {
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

  const isTilt = idx === PROJECTS_CONFIG.items.length - 1;
  return (
    <div
      style={slotStyle}
      className={`dot-book-slot ${isTilt ? 'dot-book-slot--tilt' : ''} ${isAway ? 'dot-book-slot--away' : ''} ${liveState}`}
    >
      <button
        ref={(el) => onRegister(idx, el)}
        type="button"
        style={style}
        className={`dot-book dot-book--${book.tone} ${isTilt ? 'dot-book--tilt' : ''} ${isActive ? 'dot-book--pulled' : ''}`}
        aria-label={`${book.title} — ${book.tagline}. Press Enter to open project details.`}
        aria-expanded={openIdx === idx}
        tabIndex={openOpen ? -1 : 0}
        onMouseEnter={() => onActivate(idx)}
        onFocus={() => onActivate(idx)}
        onKeyDown={(e) => onKeyDown(e, idx)}
        onClick={() => onOpen(idx)}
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
        </span>
      </button>
    </div>
  );
}

export function ProjectsSection({
  reducedMotion,
  shelfReady = true,
  onOpenChange,
}: ProjectsSectionProps) {
  const books = PROJECTS_CONFIG.items;
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [openOrigin, setOpenOrigin] = useState<BookOrigin>({
    dx: 0,
    dy: 80,
    scale: 0.36,
    spineW: 64,
    tilt: 0,
    leanDx: 0,
    leanDy: 0,
  });
  const [spreadPage, setSpreadPage] = useState<0 | 1>(0);
  const [isOpening, setIsOpening] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [isCompact, setIsCompact] = useState(isCompactViewport);

  useEffect(() => {
    const mq = window.matchMedia?.('(max-width: 900px)');
    if (!mq) return;
    const onChange = (e: MediaQueryListEvent) => setIsCompact(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const spreadOverlayRef = useRef<HTMLDivElement>(null);
  const openBookRef = useRef<HTMLElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const bookBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const lastOpenedRef = useRef<number | null>(null);
  const closeTimerRef = useRef(0);
  const skipNextFocusRef = useRef(false);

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
  const suppressCurlClickRef = useRef(false);
  const backdropDownRef = useRef<boolean | null>(null);

  const stripRefs = useRef<StripRefs[]>(
    Array.from({ length: STRIP_COUNT }, () => ({ node: null, shadeFront: null, shadeBack: null }))
  );
  const registerStrip = useCallback(
    (idx: number, field: keyof StripRefs, el: HTMLDivElement | HTMLSpanElement | null) => {
      const slot = stripRefs.current[idx];
      if (!slot) return;
      if (field === 'node') slot.node = el as HTMLDivElement | null;
      else slot[field] = el as HTMLSpanElement | null;
    },
    []
  );

  const openBook = openIdx !== null ? books[openIdx] : null;

  const commitFlipVars = useCallback((v: number, vel = 0) => {
    const el = openBookRef.current;
    if (!el) return;
    const clamped = clamp01(v);
    const bend = Math.sin(clamped * Math.PI);
    const spineDeg = -180 * smoothstep01(clamped);
    // Natural C-shaped curl rolling spine-to-tip on liftoff and tip-up on landing
    const velCurl = Math.max(-22, Math.min(22, vel * 12)) * bend;
    const curlTotal = Math.max(-102, Math.min(102, -Math.sin(clamped * Math.PI * 2) * 86 + velCurl));

    el.style.setProperty('--flip-p', clamped.toFixed(4));
    el.style.setProperty('--flip-shade', bend.toFixed(3));

    let absDeg = 0;
    for (let k = 0; k < STRIP_COUNT; k++) {
      const slot = stripRefs.current[k];
      if (!slot?.node) continue;
      const localDeg = k === 0 ? spineDeg : curlTotal * STRIP_WEIGHTS[k];
      absDeg += localDeg;
      slot.node.style.transform = `rotateY(${localDeg.toFixed(2)}deg)`;
      const slopeShade = Math.abs(Math.sin((absDeg * Math.PI) / 180)) * 0.28 + bend * 0.08;
      const edgeBias = (k / (STRIP_COUNT - 1)) * 0.08 * bend;
      const op = Math.min(0.38, slopeShade + edgeBias).toFixed(3);
      if (slot.shadeFront) slot.shadeFront.style.opacity = clamped < 0.004 ? '0' : op;
      if (slot.shadeBack) slot.shadeBack.style.opacity = clamped > 0.996 ? '0' : op;
    }

    const settled: 0 | 1 = clamped >= 0.5 ? 1 : 0;
    el.classList.toggle('dot-open-book--flipping', clamped > 0.002 && clamped < 0.998);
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
      // Loose, airy book-paper spring with soft gravity falling naturally past 90deg
      const stiffness = dragging ? 40 : 16;
      const damping = dragging ? 6.6 : 3.8;
      const gravity = dragging ? 0 : -Math.sin(clamp01(p) * Math.PI * 2) * 0.72;
      const accel = (target - p) * stiffness + gravity - flipVelRef.current * damping;

      flipVelRef.current += accel * dt;
      let next = p + flipVelRef.current * dt;

      // Soft pillowy settle onto the facing stack
      if (next < -0.032) {
        next = -0.032;
        flipVelRef.current *= -0.2;
      } else if (next > 1.032) {
        next = 1.032;
        flipVelRef.current *= -0.2;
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
    for (let k = 0; k < STRIP_COUNT; k++) {
      const slot = stripRefs.current[k];
      if (!slot) continue;
      if (slot.node) slot.node.style.transform = 'rotateY(0deg)';
      if (slot.shadeFront) slot.shadeFront.style.opacity = '0';
      if (slot.shadeBack) slot.shadeBack.style.opacity = '0';
    }
    const el = openBookRef.current;
    if (!el) return;
    el.classList.remove('dot-open-book--flipping');
    el.style.setProperty('--flip-p', '0');
    el.style.setProperty('--flip-shade', '0');
    el.style.setProperty('--hover-lift', '0');
    el.style.setProperty('--curl-r', '0px');
    el.style.setProperty('--curl-l', '0px');
  }, []);

  useEffect(() => {
    return () => {
      if (flipRafRef.current) cancelAnimationFrame(flipRafRef.current);
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const measureBookOrigin = useCallback((idx: number, mode: 'open' | 'close'): BookOrigin => {
    const btn = bookBtnRefs.current[idx];
    if (!btn) return { dx: 0, dy: 0, scale: 1, spineW: 64, tilt: 0, leanDx: 0, leanDy: 0 };
    const rect = btn.getBoundingClientRect();
    const bookEl = mode === 'close' && !isOpening ? openBookRef.current : null;
    const bookRect = bookEl?.getBoundingClientRect();
    const viewCx = bookRect ? bookRect.left + bookRect.width * 0.5 : window.innerWidth * 0.5;
    const viewCy = bookRect ? bookRect.top + bookRect.height * 0.5 : window.innerHeight * 0.5;
    const bookH = bookRect
      ? bookRect.height
      : Math.min(window.innerHeight * 0.74, 660, Math.max(240, window.innerHeight - 196));
    const bookW = bookRect ? bookRect.width : Math.min(window.innerWidth - 32, bookH * 1.5);
    // Use unrotated layout dimensions on close so tilted spines (PRISM) keep exact height & width
    const spineW = btn.offsetWidth || rect.width;
    const spineH = btn.offsetHeight || rect.height;
    const isTilt = idx === books.length - 1;
    const rad = (9 * Math.PI) / 180;
    const leanDx = isTilt ? spineW * 0.5 * (1 - Math.cos(rad)) + spineH * 0.5 * Math.sin(rad) : 0;
    const leanDy = isTilt ? spineW * 0.5 * Math.sin(rad) - spineH * 0.5 * (1 - Math.cos(rad)) : 0;
    const scale =
      mode === 'close'
        ? Math.max(0.28, Math.min(1, spineH / Math.max(240, bookH)))
        : Math.max(0.28, Math.min(1, (rect.width * 2) / Math.max(300, bookW)));
    return {
      dx: Number((rect.left + rect.width * 0.5 - viewCx).toFixed(2)),
      dy: Number((rect.top + rect.height * 0.5 - viewCy).toFixed(2)),
      scale,
      spineW: Number(Math.max(40, spineW).toFixed(2)),
      tilt: isTilt ? -9 : 0,
      leanDx: Number(leanDx.toFixed(2)),
      leanDy: Number(leanDy.toFixed(2)),
    };
  }, [books.length, isOpening]);

  const handleOpen = useCallback(
    (idx: number) => {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = 0;
      }
      setOpenOrigin(
        reducedMotion || isCompact
          ? { dx: 0, dy: 0, scale: 1, spineW: 64, tilt: 0, leanDx: 0, leanDy: 0 }
          : measureBookOrigin(idx, 'open')
      );
      resetFlip();
      // Reset shelf hover immediately so the hidden shelf holds exact resting spine slots for closing
      setActiveIdx(null);
      lastOpenedRef.current = idx;
      setIsClosing(false);
      setIsOpening(!reducedMotion && !isCompact);
      setOpenIdx(idx);
    },
    [isCompact, measureBookOrigin, reducedMotion, resetFlip]
  );

  const finishClose = useCallback(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = 0;
    }
    const restoreIdx = lastOpenedRef.current;
    resetFlip();
    setOpenIdx(null);
    setIsOpening(false);
    setIsClosing(false);
    if (restoreIdx !== null) {
      window.requestAnimationFrame(() => {
        // Restore focus for keyboard users without re-triggering the hover pull-open state
        skipNextFocusRef.current = true;
        bookBtnRefs.current[restoreIdx]?.focus();
        skipNextFocusRef.current = false;
      });
    }
  }, [resetFlip]);

  const handleClose = useCallback(() => {
    if (openIdx === null || isClosing) return;
    if (reducedMotion) {
      finishClose();
      return;
    }
    if (isCompact) {
      setActiveIdx(null);
      setIsOpening(false);
      setIsClosing(true);
      closeTimerRef.current = window.setTimeout(finishClose, 300);
      return;
    }
    // Snap any mid-flight flip cleanly so the closing cover folds the settled spread back onto the shelf
    const settleTarget: 0 | 1 = flipCurrentRef.current >= 0.5 ? 1 : 0;
    if (flipRafRef.current) {
      cancelAnimationFrame(flipRafRef.current);
      flipRafRef.current = 0;
    }
    flipCurrentRef.current = settleTarget;
    flipTargetRef.current = settleTarget;
    flipVelRef.current = 0;
    commitFlipVars(settleTarget, 0);
    setSpreadPage(settleTarget);
    setActiveIdx(null);
    const origin = measureBookOrigin(openIdx, 'close');
    setOpenOrigin(origin);
    setIsOpening(false);
    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(finishClose, origin.tilt !== 0 ? 1340 : 1240);
  }, [commitFlipVars, finishClose, isClosing, isCompact, measureBookOrigin, openIdx, reducedMotion]);

  const switchBook = useCallback(
    (delta: number) => {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = 0;
      }
      resetFlip();
      setIsClosing(false);
      setOpenIdx((prev) => {
        if (prev === null) return null;
        const next = (prev + delta + books.length) % books.length;
        lastOpenedRef.current = next;
        setActiveIdx(null);
        setOpenOrigin({
          dx: delta > 0 ? 120 : -120,
          dy: 28,
          scale: 0.72,
          spineW: 64,
          tilt: 0,
          leanDx: 0,
          leanDy: 0,
        });
        setIsOpening(!reducedMotion && !isCompact);
        return next;
      });
    },
    [books.length, isCompact, reducedMotion, resetFlip]
  );

  useEffect(() => {
    onOpenChange?.(openIdx !== null && !isClosing);
  }, [isClosing, onOpenChange, openIdx]);

  useEffect(() => {
    if (openIdx !== null) closeBtnRef.current?.focus();
  }, [openIdx]);

  // Lock page scroll while a book is open and route wheel smoothly into paper flipping
  useEffect(() => {
    if (openIdx === null) return;

    const overlay = spreadOverlayRef.current;
    const onWheel = (e: WheelEvent) => {
      if (isCompact) return;
      e.preventDefault();
      e.stopPropagation();
      if (isOpening || isClosing) return;
      const raw = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      // Add a gentle air impulse so scrolling floats the loose paper freely with gravity
      flipVelRef.current += Math.max(-2.1, Math.min(2.1, raw * 0.0085));
      setFlipTarget(flipTargetRef.current + raw * 0.0024);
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
  }, [handleClose, isClosing, isCompact, isOpening, openIdx, setFlipTarget, switchBook]);

  // Smooth corner dog-ear curl tracking cursor proximity over the open book
  const onBookPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const el = openBookRef.current;
    if (!el || isOpening || isClosing || isCompact || reducedMotion) return;

    if (dragRef.current.active) {
      const rect = el.getBoundingClientRect();
      const deltaX = dragRef.current.startX - e.clientX;
      if (Math.abs(deltaX) > 4) dragRef.current.moved = true;
      setFlipTarget(dragRef.current.startFlip + deltaX / Math.max(180, rect.width * 0.48));
      return;
    }

    const rect = el.getBoundingClientRect();
    const lx = (e.clientX - rect.left) / Math.max(1, rect.width);
    const ly = (e.clientY - rect.top) / Math.max(1, rect.height);

    // Clear corner curl once sheet is mid-flight; gently curl dog-ear when idle near bottom corner
    if (flipCurrentRef.current < 0.08 && lx > 0.52) {
      const cornerNear = clamp01(1 - Math.hypot((1 - lx) * 1.45, (1 - ly) * 1.25));
      const size = Math.round(28 + cornerNear * 52);
      el.style.setProperty('--curl-r', `${size}px`);
      el.style.setProperty('--curl-l', '0px');
      el.style.setProperty('--hover-lift', (cornerNear * 0.55).toFixed(2));
    } else if (flipCurrentRef.current > 0.92 && lx < 0.48) {
      const cornerNear = clamp01(1 - Math.hypot(lx * 1.45, (1 - ly) * 1.25));
      const size = Math.round(28 + cornerNear * 52);
      el.style.setProperty('--curl-l', `${size}px`);
      el.style.setProperty('--curl-r', '0px');
      el.style.setProperty('--hover-lift', (-(cornerNear * 0.55)).toFixed(2));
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
    if (isOpening || isClosing || isCompact || e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest('a, button:not(.dot-page-curl)')) return;
    suppressCurlClickRef.current = false;
    backdropDownRef.current = false;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startFlip: flipCurrentRef.current,
      moved: false,
    };
    const el = openBookRef.current;
    if (el) {
      el.style.setProperty('--curl-r', '0px');
      el.style.setProperty('--curl-l', '0px');
      el.style.setProperty('--hover-lift', '0');
    }
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onBookPointerUp = (e: ReactPointerEvent<HTMLElement>) => {
    if (!dragRef.current.active) return;
    const wasMoved = dragRef.current.moved;
    dragRef.current.active = false;
    suppressCurlClickRef.current = wasMoved;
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
      className={`dot-projects ${reducedMotion ? 'dot-projects--static' : ''} ${shelfReady ? 'dot-projects--ready' : ''} ${openBook && !isClosing ? 'dot-projects--open' : ''} ${isClosing ? 'dot-projects--closing' : ''}`}
      aria-labelledby="projects-heading"
    >
      {/* Quiet monochrome gallery-wall prints adding room depth behind the shelf */}
      <div className="dot-wall-art" aria-hidden="true">
        <div className="dot-wall-frame dot-wall-frame--tall">
          <div className="dot-wall-frame__mat">
            <svg viewBox="0 0 80 104" fill="none">
              <path d="M 14 90 L 14 48 A 26 26 0 0 1 66 48 L 66 90 Z" className="wall-art-ink" />
              <circle cx="52" cy="24" r="7" className="wall-art-accent" />
              <line x1="14" y1="68" x2="66" y2="68" className="wall-art-line" strokeWidth="1.2" />
            </svg>
          </div>
        </div>
        <div className="dot-wall-frame dot-wall-frame--sq">
          <div className="dot-wall-frame__mat">
            <svg viewBox="0 0 72 72" fill="none">
              <circle cx="36" cy="36" r="21" className="wall-art-line" strokeWidth="1.4" />
              <path d="M 14 48 Q 36 28 58 48" className="wall-art-ink" />
              <line x1="12" y1="48" x2="60" y2="48" className="wall-art-line" strokeWidth="1.2" />
            </svg>
          </div>
        </div>
      </div>

      {/* Floor lamp rising from off-screen right: only left half & upper section visible */}
      <div className="dot-floor-lamp" aria-hidden="true">
        <span className="dot-floor-lamp__glow" />
        <span className="dot-floor-lamp__spill" />
        <div className="dot-floor-lamp__head">
          <svg
            className="dot-floor-lamp__svg"
            width="240"
            height="196"
            viewBox="0 0 240 196"
            fill="none"
          >
            <defs>
              <radialGradient id="flamp-linen" cx="50%" cy="68%" r="64%">
                <stop offset="0%" className="flamp-core-stop" />
                <stop offset="48%" className="flamp-mid-stop" />
                <stop offset="86%" className="flamp-edge-stop" />
                <stop offset="100%" className="flamp-wing-stop" />
              </radialGradient>
              <linearGradient id="flamp-edge-shade" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#1e140a" stopOpacity="0.24" />
                <stop offset="18%" stopColor="#1e140a" stopOpacity="0" />
                <stop offset="82%" stopColor="#1e140a" stopOpacity="0" />
                <stop offset="100%" stopColor="#1e140a" stopOpacity="0.26" />
              </linearGradient>
              <radialGradient id="flamp-under" cx="50%" cy="46%" r="54%">
                <stop offset="0%" className="flamp-under-hot" />
                <stop offset="68%" className="flamp-under-mid" />
                <stop offset="100%" className="flamp-under-rim" />
              </radialGradient>
              <linearGradient id="flamp-socket" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#08080a" />
                <stop offset="35%" stopColor="#2f3035" />
                <stop offset="72%" stopColor="#16171a" />
                <stop offset="100%" stopColor="#060607" />
              </linearGradient>
              <pattern id="flamp-weave" width="4" height="4" patternUnits="userSpaceOnUse">
                <line x1="0" y1="1" x2="4" y2="1" stroke="#3a2a16" strokeOpacity="0.06" strokeWidth="0.7" />
                <line x1="2" y1="0" x2="2" y2="4" stroke="#ffffff" strokeOpacity="0.06" strokeWidth="0.6" />
              </pattern>
              <clipPath id="flamp-shade-clip">
                <path d="M 32 16 A 88 9 0 0 1 208 16 L 222 158 A 102 12 0 0 1 18 158 Z" />
              </clipPath>
            </defs>

            {/* Tapered oatmeal linen drum shade */}
            <g className="dot-floor-lamp__shade-group">
              <path
                d="M 32 16 A 88 9 0 0 1 208 16 L 222 158 A 102 12 0 0 1 18 158 Z"
                fill="url(#flamp-linen)"
              />
              <g clipPath="url(#flamp-shade-clip)">
                <rect x="14" y="6" width="212" height="166" fill="url(#flamp-weave)" />
                <rect x="14" y="6" width="212" height="166" fill="url(#flamp-edge-shade)" />
              </g>

              {/* Glowing underside opening */}
              <ellipse cx="120" cy="158" rx="102" ry="12" fill="url(#flamp-under)" />

              {/* Crisp dark rolled wire rims */}
              <path d="M 32 16 A 88 9 0 0 1 208 16" className="dot-floor-lamp__wire" strokeWidth="2.4" />
              <ellipse cx="120" cy="158" rx="102" ry="12" className="dot-floor-lamp__wire" strokeWidth="2.2" />
            </g>

            {/* Matte-black socket collar & coupling joining shade into the pole */}
            <rect x="109" y="156" width="22" height="16" rx="2.5" fill="url(#flamp-socket)" />
            <ellipse cx="120" cy="172" rx="11" ry="2.6" fill="#0f1012" />
            <rect x="115" y="170" width="10" height="26" fill="url(#flamp-socket)" />
          </svg>
        </div>
        <span className="dot-floor-lamp__pole" />
      </div>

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
            role="group"
            aria-label="Project bookshelf — hover to pull a book, click to open"
            onMouseLeave={() => setActiveIdx(null)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setActiveIdx(null);
              }
            }}
          >
            <div className="dot-shelf-books">
              {books.map((book, idx) => {
                const hasActive = shelfReady && activeIdx !== null;
                return (
                  <ShelfBookSlot
                    key={book.id}
                    book={book}
                    idx={idx}
                    isActive={hasActive && idx === activeIdx}
                    isLeft={hasActive && idx < activeIdx}
                    isRight={hasActive && idx > activeIdx}
                    openIdx={openIdx}
                    openOpen={Boolean(openBook)}
                    isAway={openIdx === idx && (isOpening || isClosing)}
                    onRegister={(i, el) => {
                      bookBtnRefs.current[i] = el;
                    }}
                    onActivate={(i) => {
                      if (skipNextFocusRef.current) {
                        skipNextFocusRef.current = false;
                        return;
                      }
                      setActiveIdx(i);
                    }}
                    onKeyDown={onBookKeyDown}
                    onOpen={handleOpen}
                  />
                );
              })}
            </div>

            {/* Pinned full-size flat book stack anchored at the right end of the plank */}
            <div className="dot-prop-stack" aria-hidden="true">
              <span className="dot-prop-book dot-prop-book--flat dot-prop-book--flat-bottom">
                <span className="dot-book__spine-band" />
                <span className="dot-prop-book__rule" />
                <span className="dot-book__spine-band" />
              </span>
              <span className="dot-prop-book dot-prop-book--flat dot-prop-book--flat-top dot-prop-book--light">
                <span className="dot-book__spine-band" />
                <span className="dot-prop-book__rule" />
                <span className="dot-book__spine-band" />
              </span>

              {/* Editorial matte stoneware urn with muted sage eucalyptus & rosemary sprigs */}
              <div className="dot-shelf-plant">
                <img
                  src="/images/projects/shelf-plant.webp"
                  alt=""
                  width={680}
                  height={669}
                  className="dot-shelf-plant__img"
                  decoding="async"
                  draggable={false}
                />
              </div>
            </div>
          </div>
          <div className="dot-wood-plank" aria-hidden="true" />
          <div className="dot-shelf-supports" aria-hidden="true">
            <span className="dot-shelf-bracket dot-shelf-bracket--left" />
            <span className="dot-shelf-bracket dot-shelf-bracket--right" />
          </div>
          <p className="dot-shelf-hint">Click a book to open it</p>
        </div>
      </div>

      {/* Real 3D hardcover book lifting off the shelf, opening, and continuously flipping with cursor/wheel */}
      {openBook ? (
        <div
          ref={spreadOverlayRef}
          className={`dot-spread ${isClosing ? 'dot-spread--closing' : ''}`}
          role="dialog"
          aria-modal="false"
          aria-labelledby="dot-spread-title"
        >
          <button
            type="button"
            className="dot-spread__backdrop"
            aria-label="Close project book"
            tabIndex={-1}
            onPointerDown={() => {
              backdropDownRef.current = true;
            }}
            onClick={() => {
              if (backdropDownRef.current === false) {
                backdropDownRef.current = null;
                return;
              }
              backdropDownRef.current = null;
              handleClose();
            }}
          />

          <div
            className="dot-spread__wrap"
            style={
              {
                '--origin-x': `${openOrigin.dx}px`,
                '--origin-y': `${openOrigin.dy}px`,
                '--origin-scale': openOrigin.scale.toFixed(3),
                '--origin-spine-w': `${openOrigin.spineW}px`,
                '--origin-tilt': `${openOrigin.tilt}deg`,
                '--origin-lean-dx': `${openOrigin.leanDx}px`,
                '--origin-lean-dy': `${openOrigin.leanDy}px`,
              } as CSSProperties
            }
          >
            <button
              ref={closeBtnRef}
              type="button"
              className="dot-spread__close"
              onClick={handleClose}
            >
              Close ✕
            </button>

            <article
                ref={openBookRef}
                key={openBook.id}
                className={`dot-open-book dot-open-book--${openBook.tone} ${isOpening ? 'dot-open-book--opening' : ''} ${isClosing ? 'dot-open-book--closing' : ''} ${isClosing && openOrigin.tilt !== 0 ? 'dot-open-book--closing-tilt' : ''} ${spreadPage === 1 ? 'dot-open-book--page2' : ''}`}
                style={
                  {
                    '--book-board': openBook.spineBg,
                    '--spine-bg': openBook.spineBg,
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
                onAnimationEnd={(e) => {
                  if (
                    e.animationName === 'bookCenterAndReturn' ||
                    e.animationName === 'bookCenterAndReturnTilt' ||
                    e.animationName === 'mobileSheetOut'
                  ) {
                    finishClose();
                  }
                }}
              >
                {/* Permanent base left page: Spread 1 (01 Overview) */}
                <div
                  className="dot-open-book__page dot-open-book__page--left"
                  aria-hidden={!isCompact && spreadPage === 1 ? true : undefined}
                >
                  <OverviewLeftPage book={openBook} active={isCompact || spreadPage === 0} />
                </div>

                {/* Permanent base right page: Spread 2 (04 Edition Cover) */}
                <div
                  className="dot-open-book__page dot-open-book__page--right"
                  aria-hidden={!isCompact && spreadPage === 0 ? true : undefined}
                >
                  <EditionRightPage book={openBook} />
                </div>

                {/* Center spine valley crease + floating shadow cast onto pages beneath the leaf */}
                <div className="dot-open-book__gutter" aria-hidden="true" />
                <div className="dot-open-book__cast-shadow" aria-hidden="true" />

                {/* Flat seamless pages shown at rest so zero strip seams appear over photos or text */}
                <div
                  className="dot-open-book__flat-page dot-open-book__flat-page--right dot-open-book__page dot-open-book__page--right"
                  aria-hidden={!isCompact && (spreadPage === 1 || isOpening) ? true : undefined}
                >
                  <PhotoRightPage book={openBook} active={isCompact || spreadPage === 0} />
                </div>
                <div
                  className="dot-open-book__flat-page dot-open-book__flat-page--left dot-open-book__page dot-open-book__page--left"
                  aria-hidden={!isCompact && spreadPage === 0 ? true : undefined}
                >
                  <NotesLeftPage book={openBook} />
                </div>

                {/* Curved 6-strip 3D paper leaf revealed strictly while turning between spreads */}
                <div className="dot-paper-leaf" aria-hidden="true">
                  <CurvedPageStrip idx={0} book={openBook} onRegister={registerStrip} />
                </div>

                {/* Interactive bottom dog-ear corners folding up on hover */}
                {!isOpening && !isClosing && spreadPage === 0 ? (
                  <button
                    type="button"
                    className="dot-page-curl dot-page-curl--right"
                    aria-label="Fold corner or scroll to turn to next page"
                    onClick={() => {
                      if (suppressCurlClickRef.current) {
                        suppressCurlClickRef.current = false;
                        return;
                      }
                      setFlipTarget(1);
                    }}
                  />
                ) : null}
                {!isOpening && !isClosing && spreadPage === 1 ? (
                  <button
                    type="button"
                    className="dot-page-curl dot-page-curl--left"
                    aria-label="Fold corner or scroll up to turn to previous page"
                    onClick={() => {
                      if (suppressCurlClickRef.current) {
                        suppressCurlClickRef.current = false;
                        return;
                      }
                      setFlipTarget(0);
                    }}
                  />
                ) : null}

                {/* Standing spine revealed as the closed book turns sideways straight into its empty shelf slot */}
                {isClosing ? (
                  <div
                    className={`dot-open-book__closing-spine dot-book--${openBook.tone}`}
                    aria-hidden="true"
                  >
                    <span className="dot-book__spine">
                      <span className="dot-book__spine-band dot-book__spine-band--top" />
                      <span className="dot-book__spine-num">{openBook.index}</span>
                      <span className="dot-book__spine-title">{openBook.title}</span>
                      <span className="dot-book__spine-year">&apos;{openBook.year.slice(-2)}</span>
                      <span className="dot-book__spine-band dot-book__spine-band--bot" />
                    </span>
                  </div>
                ) : null}

                {/* Hardcover front board: lifts closed and opens, or folds shut over the current spread and returns */}
                {isOpening || isClosing ? (
                  <div
                    className={`dot-flip-leaf ${isClosing ? 'dot-flip-leaf--cover-close' : 'dot-flip-leaf--cover'}`}
                    aria-hidden="true"
                    onAnimationEnd={(e) => {
                      if (e.animationName === 'bookCoverOpen') setIsOpening(false);
                    }}
                  >
                    <div className="dot-flip-leaf__face dot-flip-leaf__face--front dot-open-book__cover-front">
                      <BookCoverArt book={openBook} size="spread" />
                    </div>
                    <div className="dot-flip-leaf__face dot-flip-leaf__face--back dot-open-book__cover-back">
                      <div className="dot-open-book__page dot-open-book__page--left">
                        {isClosing && spreadPage === 1 ? (
                          <NotesLeftPage book={openBook} />
                        ) : (
                          <OverviewLeftPage book={openBook} active={false} showId={false} />
                        )}
                      </div>
                    </div>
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
    </section>
  );
}
