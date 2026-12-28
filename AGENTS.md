# AGENTS.md — Portfolio Engineering Governance

This file defines mandatory engineering rules automatically discovered by Antigravity and AI coding agents in `d:\Projects\Portfolio`.

Detailed living documents live in `agents/` and technical guides live in `references/`.

---

## 1. Engineering Foundations (Non-Negotiable)

- **SOLID Principles**: Keep UI presentation, state/config, 3D scene rendering, GLTF model loading, and animation loops cleanly separated behind narrow TypeScript interfaces (`heroConfig.ts`, `HeroSection.tsx`, `CharacterCanvas.tsx`, `createCharacter.ts`, `characterAnimation.ts`).
- **OWASP Security**: Zero `dangerouslySetInnerHTML`, `eval`, `new Function`, raw DOM injection, hardcoded secrets, or unpinned `http://` external origins. Enforce strict `rel="noopener noreferrer"` on external links, `npm audit`, and production CSP/security headers (`public/_headers`, `vercel.json`).
- **Accessibility (WCAG 2.2 AA)**: Always preserve `prefers-reduced-motion` support (both CSS and Three.js `CharacterAnimator`), keyboard navigation (`Tab`, `Enter`, `Space`, `Escape`), visible focus indicators, semantic landmarks, and >= 4.5:1 text contrast (`#F1F0D8` on `#07566A`).
- **Production Readiness**: Clamp DPR (`<= 2`), handle WebGL context creation failure gracefully, dispose every Three.js geometry/material/texture/PMREM target on unmount, avoid React state updates inside `requestAnimationFrame` or high-frequency `pointermove` events, and guarantee zero horizontal overflow (`scrollWidth <= innerWidth`).

---

## 2. Five-Role Collaboration Model

All non-trivial changes move through five explicit specialist lenses (full playbooks in `agents/Agents.md` and `references/roles-and-collaboration.md`):

1. **Design Engineer** — Visual direction, typography (`Big Shoulders Display` + `Plus Jakarta Sans`), color tokens (`tokens.css`), motion feel, responsive framing, WCAG contrast & reduced motion.
2. **Architect** — SOLID boundaries, ADR ownership (`agents/Decision.md`), dependency graph health (`graphify`), bundle & runtime performance budgets.
3. **Developer** — Modular TypeScript/React/Three.js implementation, clean helpers, resource disposal, OWASP secure coding, keeping `agents/Memory.md` accurate.
4. **QA Engineer** — Automated unit/component/accessibility tests (`Vitest`, `Testing Library`, `axe-core`), ESLint (`jsx-a11y`, `security`), visual/responsive desktop + mobile verification.
5. **Deploy Engineer** — Production build optimization, static security audit, HTTP security headers, CI pipeline (`.github/workflows/ci.yml`), release & rollback readiness.

### Mandatory Handoff Rules
- **Design + Architect sign off before major UI/3D refactors** (`agents/Decision.md` updated for architectural changes).
- **Developer never merges directly without QA gate** (`npm run check` must pass with 0 errors).
- **QA & Deploy retain veto power** on failing tests, accessibility violations, high-severity vulnerabilities, or unverified runtime regressions.

---

## 3. Mandatory Verification Gate

Before marking any code change complete, run:

```bash
npm run check
```

Which executes:
1. `npm run typecheck` — Strict TypeScript verification (`tsc -b --noEmit`)
2. `npm run lint` — ESLint (`typescript-eslint`, `react-hooks`, `jsx-a11y`, `security`)
3. `npm run test` — Vitest + React Testing Library + `axe-core` accessibility suite
4. `npm run security` — Static OWASP anti-pattern scan + `npm audit`
5. `npm run build` — Production Vite bundle check

---

## 4. Living Documentation Map

- `agents/Agents.md` — Complete coding standard, SOLID/OWASP/A11y rules, and 5-role RACI matrix
- `agents/Memory.md` — Project knowledge base, architecture map, 3D rig invariants, and environment context
- `agents/Decision.md` — Architecture Decision Records (ADRs) & iteration cycle logs
- `agents/Workflow.md` — Day-to-day dev, testing, debugging, `graphify`, and deployment runbooks
- `references/` — Technical reference manuals for stack, standards, and role operations
