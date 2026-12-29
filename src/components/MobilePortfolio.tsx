import { useCallback, useEffect, useRef, useState } from 'react';
import { HERO_CONFIG } from '../config/heroConfig';
import { PROJECTS_CONFIG, type ProjectBook } from '../config/projectsConfig';
import '../styles/mobilePortfolio.css';

function safeExternalUrl(raw?: string): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' ? parsed.href : null;
  } catch {
    return null;
  }
}

function getContactHref(): string {
  const raw = HERO_CONFIG.socials.find((s) => s.label === 'Email')?.href ?? '';
  return raw.startsWith('mailto:') ? raw : 'mailto:hello@ankushsingh.dev';
}

export function MobilePortfolio() {
  const books = PROJECTS_CONFIG.items;
  const [daylight, setDaylight] = useState(false);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastOpenedRef = useRef<number | null>(null);

  const activeBook: ProjectBook | null = activeIdx !== null ? books[activeIdx] : null;
  const contactHref = getContactHref();
  const validSocials = HERO_CONFIG.socials.filter(
    (s) => s.id !== 'email' && Boolean(safeExternalUrl(s.href))
  );

  useEffect(() => {
    document.documentElement.toggleAttribute('data-daylight', daylight);
    return () => {
      document.documentElement.removeAttribute('data-daylight');
    };
  }, [daylight]);

  const handleClose = useCallback(() => {
    const restoreIdx = lastOpenedRef.current;
    setActiveIdx(null);
    if (restoreIdx !== null) {
      window.requestAnimationFrame(() => {
        rowRefs.current[restoreIdx]?.focus();
      });
    }
  }, []);

  const handleOpen = useCallback((idx: number) => {
    lastOpenedRef.current = idx;
    setActiveIdx(idx);
  }, []);

  const switchProject = useCallback(
    (delta: number) => {
      setActiveIdx((prev) => {
        if (prev === null) return null;
        const next = (prev + delta + books.length) % books.length;
        lastOpenedRef.current = next;
        return next;
      });
    },
    [books.length]
  );

  useEffect(() => {
    if (activeIdx === null) return;
    closeBtnRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
      if (e.key === 'ArrowRight') switchProject(1);
      if (e.key === 'ArrowLeft') switchProject(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeIdx, handleClose, switchProject]);

  const liveHref = safeExternalUrl(activeBook?.liveUrl);
  const repoHref = safeExternalUrl(activeBook?.repoUrl);

  return (
    <div className="mob-app">
      <header className="mob-header">
        <a href="#home" className="mob-brand">
          {HERO_CONFIG.monogram}
        </a>

        <nav className="mob-nav" aria-label="Primary navigation">
          <a href="#projects" className="mob-nav-link">
            Projects
          </a>
          <a href="#contact" className="mob-nav-link">
            Contact
          </a>
          <button
            type="button"
            className="mob-theme-btn"
            aria-label={daylight ? 'Switch to night mode' : 'Switch to daylight mode'}
            aria-pressed={daylight}
            onClick={() => setDaylight((prev) => !prev)}
          >
            {daylight ? '☾' : '☀'}
          </button>
        </nav>
      </header>

      <main className="mob-main">
        <section id="home" className="mob-hero" aria-labelledby="mob-hero-title">
          <div className="mob-portrait-wrap">
            <img
              src="/images/ankush-portrait.webp?v=2"
              alt="Portrait of Ankush Kumar Singh"
              className="mob-portrait"
              width={480}
              height={540}
              decoding="async"
            />
          </div>

          <p className="mob-eyebrow">{HERO_CONFIG.labels.name} · Creative Developer</p>
          <h1 id="mob-hero-title" className="mob-title">
            {HERO_CONFIG.headline.fullText}
          </h1>
          <p className="mob-pitch">
            {HERO_CONFIG.labels.taglinePrefix} {HERO_CONFIG.labels.taglineHighlight}{' '}
            {HERO_CONFIG.labels.taglineSuffix}
          </p>

          <div className="mob-hero-actions">
            <a href={contactHref} className="mob-btn-primary">
              Contact
            </a>
            <a href="#projects" className="mob-btn-link">
              View Projects ↓
            </a>
          </div>
        </section>

        <section id="projects" className="mob-projects" aria-labelledby="mob-projects-heading">
          <div className="mob-section-head">
            <h2 id="mob-projects-heading" className="mob-section-title">
              {PROJECTS_CONFIG.title}
            </h2>
            <span className="mob-count">{String(books.length).padStart(2, '0')}</span>
          </div>

          <ul className="mob-project-list">
            {books.map((book, idx) => (
              <li key={book.id} className="mob-project-item">
                <button
                  ref={(el) => {
                    rowRefs.current[idx] = el;
                  }}
                  type="button"
                  className="mob-project-row"
                  aria-label={`${book.title} — ${book.tagline}. Open project details.`}
                  onClick={() => handleOpen(idx)}
                >
                  <div className="mob-project-info">
                    <div className="mob-project-meta">
                      <span>{book.index}</span>
                      <span>
                        {book.category} · {book.year}
                      </span>
                    </div>
                    <span className="mob-project-title">{book.title}</span>
                    <span className="mob-project-tagline">{book.tagline}</span>
                  </div>

                  <div className="mob-project-side" aria-hidden="true">
                    <img
                      src={book.previewImage}
                      alt=""
                      className="mob-project-thumb"
                      width={64}
                      height={48}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="mob-project-arrow">→</span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer id="contact" className="mob-footer">
        <p className="mob-footer-label">Let&apos;s work together</p>
        <a href={contactHref} className="mob-btn-primary">
          Email me
        </a>
        {validSocials.length > 0 ? (
          <ul className="mob-socials">
            {validSocials.map((s) => (
              <li key={s.id}>
                <a
                  href={safeExternalUrl(s.href) ?? '#'}
                  target="_blank" rel="noopener noreferrer"
                  className="mob-nav-link"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </footer>

      {activeBook ? (
        <div
          className="mob-sheet"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mob-sheet-title"
        >
          <div className="mob-sheet-top">
            <span className="mob-sheet-count">
              {activeBook.index} / {String(books.length).padStart(2, '0')}
            </span>
            <button
              ref={closeBtnRef}
              type="button"
              className="mob-sheet-close"
              onClick={handleClose}
            >
              Close ✕
            </button>
          </div>

          <article className="mob-sheet-body">
            <p className="mob-sheet-meta">
              {activeBook.category} · {activeBook.year}
            </p>
            <h3 id="mob-sheet-title" className="mob-sheet-title">
              {activeBook.title}
            </h3>

            <figure className="mob-sheet-figure">
              <img
                src={activeBook.previewImage}
                alt={`${activeBook.title} preview`}
                className="mob-sheet-img"
                width={900}
                height={600}
                decoding="async"
              />
              <figcaption className="mob-sheet-caption">{activeBook.previewCaption}</figcaption>
            </figure>

            <p className="mob-sheet-desc">{activeBook.description}</p>

            <div className="mob-sheet-block">
              <h4 className="mob-sheet-subtitle">How it was built</h4>
              <ul className="mob-sheet-list">
                {activeBook.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <ul className="mob-sheet-tags" aria-label="Technologies used">
              {activeBook.stack.map((tech) => (
                <li key={tech} className="mob-tag">
                  {tech}
                </li>
              ))}
            </ul>

            {liveHref || repoHref ? (
              <div className="mob-sheet-links">
                {liveHref ? (
                  <a
                    href={liveHref}
                    target="_blank" rel="noopener noreferrer"
                    className="mob-btn-primary"
                  >
                    Live
                  </a>
                ) : null}
                {repoHref ? (
                  <a
                    href={repoHref}
                    target="_blank" rel="noopener noreferrer"
                    className="mob-btn-outline"
                  >
                    Code
                  </a>
                ) : null}
              </div>
            ) : (
              <p className="mob-sheet-soon">Links coming soon</p>
            )}
          </article>

          <div className="mob-sheet-foot">
            <button
              type="button"
              className="mob-sheet-nav"
              aria-label="Open previous project"
              onClick={() => switchProject(-1)}
            >
              ← Prev
            </button>
            <button
              type="button"
              className="mob-sheet-nav"
              aria-label="Open next project"
              onClick={() => switchProject(1)}
            >
              Next →
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
