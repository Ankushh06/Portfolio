# Standards Reference: SOLID, OWASP, Accessibility & Production Readiness

Concrete engineering rules and verification criteria applied across `d:\Projects\Portfolio`.

---

## 1. SOLID Principles Checklist

### Single Responsibility Principle (SRP)
- Keep configuration (`heroConfig.ts`), visual layout (`HeroTypography.tsx`, `Navbar.tsx`), WebGL canvas lifecycle (`CharacterCanvas.tsx`), 3D geometry construction (`createCharacter.ts`), textures (`proceduralTextures.ts`), and pose math (`characterAnimation.ts`) in separate focused modules.
- **Anti-pattern to avoid**: Mixing Three.js mesh creation inside React JSX components or triggering React state updates inside animation ticks.

### Open/Closed Principle (OCP)
- Add new hero labels, navigation items, or branding by editing `HERO_CONFIG` without altering `HeroTypography` or `Navbar` internals.
- Add new character reactions (e.g., head tilt, celebration wave) by adding state blends inside `CharacterAnimator` without changing `CharacterCanvas` event plumbing.

### Liskov Substitution Principle (LSP)
- Any character factory adhering to `CharacterRig` must be interchangeable inside `CharacterCanvas` and `CharacterAnimator`, including deterministic `dispose()`.

### Interface Segregation Principle (ISP)
- Pass minimal prop slices (`HeroConfig` labels/headline, `PointerState` ref, `reducedMotion` flag) instead of monolithic context objects.

### Dependency Inversion Principle (DIP)
- UI components depend on typed abstractions (`HeroConfig`, `PointerState`, `CharacterRig`) rather than concrete DOM selectors or Three.js mesh internals.

---

## 2. OWASP Top 10 & Frontend Security Controls

| Control Area | Rule in This Repo | Automated Enforcement |
| :--- | :--- | :--- |
| **DOM XSS Prevention (A03)** | Zero `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `eval`, `new Function`, or `document.write`. | `scripts/security-check.mjs` + `eslint-plugin-security` |
| **Security Headers (A05)** | Ship `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy`. | `public/_headers`, `vercel.json`, `index.html` referrer meta |
| **Supply Chain Hygiene (A06)** | Minimal dependencies (`react`, `react-dom`, `three`), pinned lockfile, high-severity audit gate. | `npm run security` (`npm audit --audit-level=high`) |
| **External Origins & Links (A01/A08)** | HTTPS-only font endpoints (`fonts.googleapis.com`, `fonts.gstatic.com`); `rel="noopener noreferrer"` on external `_blank` links. | `scripts/security-check.mjs` |
| **Secrets Protection (A02)** | Never store API keys, tokens, or `.env` secrets in client code or committed files. | `.gitignore` + `scripts/security-check.mjs` |

---

## 3. WCAG 2.2 Level AA Accessibility Checklist

- **Perceivable**:
  - High-contrast text (`#F1F0D8` ivory on `#07566A` deep teal exceeds 7.5:1; `#96C1CA` muted labels stay clear against dark teal gradients).
  - Split decorative wordmark letters carry `aria-hidden="true"` inside a unified `<h1 aria-label="PORTFOLIO">`.
  - `<canvas>` exposes `role="img"` and descriptive `aria-label`.
- **Operable**:
  - Full keyboard traversal (`Tab`) across brand link, nav links, mobile menu toggle, interactive canvas (`Enter`/`Space` wave), and scroll button.
  - Visible `:focus-visible` outlines (`--accent-turquoise`).
  - Mobile menu supports `aria-expanded`, `aria-controls`, and `Escape` close.
- **Robust & Motion-Safe**:
  - Honors `prefers-reduced-motion: reduce` in both CSS (`@media`) and Three.js (`CharacterAnimator`).
  - Automated `axe-core` audit runs in `src/__tests__/HeroSection.test.tsx`.

---

## 4. Production Readiness Checklist

- `npm run check` exits `0` (`typecheck`, `lint`, `test`, `security`, `build`).
- `WebGLRenderer` creation wrapped safely so UI stays legible if WebGL is unavailable.
- Every GPU buffer/material/texture/environment map is disposed on React unmount.
- Zero horizontal overflow at `360px`, `390px`, `768px`, `1024px`, and `1440px`.
