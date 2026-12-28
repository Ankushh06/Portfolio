# Agents Engineering Charter & Collaboration Standard

This document establishes the complete coding standard, engineering principles, security/accessibility baselines, production readiness bar, and five-role collaboration rules for `d:\Projects\Portfolio`.

---

## 1. Coding Standards (TypeScript, React, CSS, Three.js)

### 1.1 TypeScript & Code Style
- **Strict Mode Always**: `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`. Never weaken types with `any` (use `unknown` + narrowing or explicit interfaces).
- **Explicit Contracts**: Export clear domain interfaces (`HeroConfig`, `CharacterRig`, `CharacterAnimationInput`, `PointerState`) at module boundaries.
- **Small Single-Purpose Functions**: Prefer early returns and shallow nesting (`<= 3` levels). Extract repeated geometry/UI builders instead of copy-pasting blocks.
- **Deterministic Randomness**: Procedural textures and 3D distributions (`proceduralTextures.ts`, `createCharacter.ts`) must use seeded PRNGs (`seededRandom`, `seededNoise`) so renders are reproducible across reloads and tests.
- **Zero Side-Effect Leaks**: Every `addEventListener`, `ResizeObserver`, `requestAnimationFrame`, and Three.js GPU resource (`BufferGeometry`, `Material`, `Texture`, `PMREMGenerator`, `WebGLRenderTarget`, `WebGLRenderer`) must have deterministic teardown in `useEffect` cleanup / `dispose()`.

### 1.2 React & State Discipline
- **Ref-Driven High-Frequency Motion**: Never store mouse coordinates or animation frame ticks in `useState`. Update `useRef` targets and mutate DOM transforms / Three.js scene objects inside a single `requestAnimationFrame` loop.
- **Config Isolation**: Keep editable copy and branding tokens in `src/config/heroConfig.ts` and `src/styles/tokens.css`; components remain stateless/presentational wherever possible.

### 1.3 CSS & Responsive Layout
- Use CSS custom properties (`tokens.css`) as the single source of truth for palette, font stacks, easing curves, and gutters.
- Use fluid `clamp()` sizing across breakpoints (`<= 720px` mobile, `721px–1080px` tablet, `> 1080px` desktop) and verify `document.documentElement.scrollWidth <= window.innerWidth`.

---

## 2. SOLID Principles Applied to This Codebase

| Principle | Mandate in This Project | Concrete Boundary |
| :--- | :--- | :--- |
| **S — Single Responsibility** | Each module owns exactly one axis of change. | `heroConfig.ts` (copy/config), `HeroBackground.tsx` (backdrop), `HeroTypography.tsx` (headline/labels), `createCharacter.ts` (3D mesh rig), `characterAnimation.ts` (pose/motion), `proceduralTextures.ts` (canvas textures), `CharacterCanvas.tsx` (WebGL lifecycle). |
| **O — Open/Closed** | Add new nav items, labels, expressions, or textures without modifying core orchestrators. | Extend `HERO_CONFIG`, add animation tracks in `CharacterAnimator`, or register new procedural textures in `CharacterTextures`. |
| **L — Liskov Substitution** | Interfaces and rig abstractions must remain drop-in replaceable. | Any character builder returning `CharacterRig` works seamlessly with `CharacterAnimator` and `CharacterCanvas` without altering animation logic. |
| **I — Interface Segregation** | Components receive only the props they actually consume. | `Navbar` takes `{ monogram, monogramTag, navItems }`; `ScrollIndicator` takes `{ label }`; `CharacterAnimator.update` receives only `CharacterAnimationInput`. |
| **D — Dependency Inversion** | High-level UI orchestrators depend on contracts, not raw procedural details. | `HeroSection` coordinates via `PointerState` and `HeroConfig` rather than reaching into Three.js bones or mesh materials. |

---

## 3. OWASP Security Standards (Frontend & Supply Chain)

Mapped to **OWASP Top 10 (2021)** & **OWASP Cheat Sheet Series**:

1. **A01 Broken Access Control / Tabnabbing**: External links (`target="_blank"`) must include `rel="noopener noreferrer"`. Only expose static public assets—never embed private tokens or local paths in client bundles.
2. **A03 Injection / DOM XSS**:
   - Strictly forbid `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `document.write`, `eval`, and `new Function`.
   - Validate or sanitize any future dynamic query params or URL inputs before rendering or passing to Three.js loaders.
3. **A05 Security Misconfiguration**:
   - Ship production HTTP security headers (`public/_headers` and `vercel.json`): `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and strict `Permissions-Policy`.
4. **A06 Vulnerable and Outdated Components**:
   - Pin dependencies in `package-lock.json`, keep runtime dependencies minimal (`react`, `react-dom`, `three`), and run `npm run security` (`npm audit` + static OWASP scan) on every PR.
5. **A08 Software and Data Integrity**:
   - Enforce CI verification via `.github/workflows/ci.yml`; load Google Fonts exclusively over `https://` with `preconnect`.
6. **WebGL Resource Safety**:
   - Cap pixel ratio (`Math.min(window.devicePixelRatio || 1, 2)`), clamp canvas frame delta (`Math.min(dt, 0.05)`), and bound procedural geometry counts to prevent GPU memory exhaustion.

---

## 4. Accessibility Standards (WCAG 2.2 Level AA)

1. **Motion Safety (WCAG 2.3.3)**: Listen to `(prefers-reduced-motion: reduce)` in both CSS (`@media`) and TypeScript (`CharacterCanvas` / `CharacterAnimator`), switching immediately to a calm static pose with zero parallax drift.
2. **Keyboard Operability (WCAG 2.1.1 / 2.4.7)**:
   - Top navigation, mobile menu toggle (`aria-expanded`, `aria-controls`, `Escape` close), interactive 3D canvas (`tabIndex={0}`, `Enter`/`Space` greeting wave), and scroll cue button must be 100% keyboard reachable with clear `:focus-visible` outlines.
3. **Semantic Landmarks & Screen Readers (WCAG 1.1.1 / 1.3.1 / 4.1.2)**:
   - Use `<header>`, `<nav aria-label="...">`, `<main>`, `<section aria-label="...">`, unified accessible `<h1>` (`aria-label="PORTFOLIO"` while decorative split letters use `aria-hidden="true"`), and descriptive `role="img"` + `aria-label` on `<canvas>`.
4. **Visual Contrast (WCAG 1.4.3)**:
   - Primary text `#F1F0D8` on `#07566A` achieves high editorial contrast (`> 7.5:1`); muted `#96C1CA` labels stay readable over `#032D38`–`#07566A`.
5. **Automated Verification**: `eslint-plugin-jsx-a11y` + `axe-core` tests in Vitest must pass with **0 violations**.

---

## 5. Production Readiness Standards

- **Zero Console Errors/Warnings** in production build and test suites.
- **Chunk & Bundle Discipline**: Vendor-split `three` in `vite.config.ts` (`manualChunks`) so app bundle stays fast and cacheable.
- **Graceful Degradation**: Wrap `new THREE.WebGLRenderer` in `try/catch` and handle `webglcontextlost` safely so typography and UI remain functional even without WebGL.
- **Single Verification Command**: `npm run check` validates types, lint, tests, security, and production build together.

---

## 6. Five Specialized Engineering Roles & Collaboration Rules

### Role 1: Design Engineer
- **Owns**: Visual aesthetic, typography scale, color tokens (`tokens.css`), studio lighting mood, animation easing/curves, character silhouette & facial expressiveness, responsive composition, WCAG contrast & motion comfort.
- **Deliverables**: Design tokens, CSS layout rules, visual QA critique, motion timing specs.
- **Collaborates With**: Architect (performance cost of visual effects), Developer (exact DOM/Three.js implementation), QA (visual/a11y sign-off).

### Role 2: Architect
- **Owns**: System modularity, SOLID boundaries, technology selection, ADR maintenance (`agents/Decision.md`), dependency graph health (`graphify`), performance & bundle budgets.
- **Deliverables**: Interface contracts, module boundaries, ADRs, `graphify` structural audits (`god-nodes`, zero import cycles).
- **Collaborates With**: Design Engineer (feasibility vs complexity), Developer (code structure review), Deploy Engineer (build chunking, runtime targets).

### Role 3: Developer
- **Owns**: Feature implementation in React, TypeScript, CSS, and Three.js; procedural geometry & texture craft; resource disposal; updating `agents/Memory.md` when internals change.
- **Deliverables**: Clean production code, TypeScript strict compliance, unit-testable modules, updated `graphify` index.
- **Collaborates With**: Architect (follows contracts), Design Engineer (iterates visual polish), QA Engineer (fixes test/lint/a11y findings).

### Role 4: QA Engineer
- **Owns**: Automated test suite (`Vitest` + `Testing Library` + `axe-core`), ESLint (`jsx-a11y`, `security`), regression checks, desktop/tablet/mobile responsiveness & interaction verification.
- **Deliverables**: Test suites in `src/__tests__/`, accessibility audit passes, bug reports with reproduction steps.
- **Veto Power**: Blocks merge/release on any failing test, TypeScript error, lint error, accessibility violation, or layout overflow.

### Role 5: Deploy Engineer
- **Owns**: CI/CD pipelines (`.github/workflows/ci.yml`), static security checks (`scripts/security-check.mjs`), dependency audit (`npm audit`), production HTTP security headers (`public/_headers`, `vercel.json`), release & rollback playbooks.
- **Deliverables**: Reproducible builds (`npm run build`), security verification, hosting config, release sign-off.
- **Veto Power**: Blocks deployment on failing security audits, unpinned/vulnerable packages, missing headers, or failed CI build.

### Specialized Collaboration Rules (Stage-Gate Protocol)
1. **Brief -> Architecture Gate**: No new library or cross-cutting module is introduced without an ADR entry in `agents/Decision.md` approved by **Architect** + **Design Engineer**.
2. **Implementation -> Self-Check**: **Developer** must keep diffs scoped, preserve existing comments/docstrings, and run `npm run typecheck` + `npm run lint` before handoff.
3. **QA Verification Gate**: **QA Engineer** runs `npm run test` (including `axe-core`) and verifies interactive/responsive edge cases (including reduced-motion and keyboard flows).
4. **Release Gate**: **Deploy Engineer** runs `npm run check` (`typecheck` + `lint` + `test` + `security` + `build`) and refreshes `graphify update .` before tagging or deploying.
5. **No Silent Bypasses**: Disabling ESLint rules, skipping tests (`it.skip`), or loosening `tsconfig` strictness requires explicit Architect + QA approval documented in `agents/Decision.md`.
