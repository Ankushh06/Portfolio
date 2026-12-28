# Tech Stack Reference

Technical guide to the core libraries, build configuration, 3D architecture, and CLI utilities powering `d:\Projects\Portfolio`.

---

## 1. Frontend Core (`React 19` + `TypeScript 5.8` + `Vite 6`)

- **Entry**: `src/main.tsx` -> `src/App.tsx` -> `src/components/HeroSection.tsx`
- **Strict TypeScript** (`tsconfig.app.json`):
  - `target: "ES2022"`, `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `noUncheckedSideEffectImports: true`.
- **Vite Build Optimization** (`vite.config.ts`):
  - Splits `three` into a dedicated `three-*.js` vendor chunk via `manualChunks` for long-term browser caching and clean bundle warnings.
- **Editable Config** (`src/config/heroConfig.ts`):
  - All user-editable hero placeholders (`monogram`, `monogramTag`, `navItems`, `labels`, `headline`, `scrollCue`) live in `HERO_CONFIG` (`HeroConfig`).

---

## 2. Styling & Design System (`tokens.css` + `hero.css`)

- **Palette Tokens**:
  - Primary Background: `--bg-teal-primary: #07566a`
  - Deep Background: `--bg-teal-deep: #032d38`
  - Warm Ivory Text: `--text-ivory: #f1f0d8`
  - Muted Pale Teal: `--text-muted-teal: #96c1ca`
  - Soft Turquoise Accent: `--accent-turquoise: #5dc9d7`
- **Typography**:
  - Display: `'Big Shoulders Display'` (weights 700/800/900 via Google Fonts `index.html`)
  - Body/Labels: `'Plus Jakarta Sans'`, `'Space Grotesk'`
- **Fluid Sizing & Breakpoints**:
  - `clamp()` sizing adapts cleanly across desktop, tablet (`<= 1024px`), and mobile (`<= 720px`) without horizontal overflow (`overflow-x: hidden`).

---

## 3. Three.js 3D Character & Rendering Pipeline

- **Renderer Setup** (`src/components/CharacterCanvas.tsx`):
  - `THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' })`
  - `ACESFilmicToneMapping` (`toneMappingExposure = 1.14`) + `PCFSoftShadowMap`
  - `PMREMGenerator` + `RoomEnvironment` for studio specular catchlights
  - `Math.min(window.devicePixelRatio || 1, 2)` pixel ratio cap
  - 4-point lighting: `HemisphereLight`, shadow-casting warm `DirectionalLight` key, cool teal fill, and turquoise rim lights
- **Procedural Geometry & Textures**:
  - `src/three/proceduralTextures.ts`: `createCharacterTextures()` builds skin blush, roughness, radial iris, hair bump, cotton tee weave + `"HELLO"` graphic, tonal cargo ripstop, sneaker bump, and soft radial shadow disc.
  - `src/three/createCharacter.ts`: `createPixarCharacter()` constructs sculpted head/sockets, spherical-cap iris + clearcoat cornea, blinking eyelids, tousled curls, oversized tee, articulated arms/fingers, smartwatch, cargo pockets, sneakers, and invisible hit collider.
- **Animation State Machine** (`src/three/characterAnimation.ts`):
  - `CharacterAnimator.update(dt, input)` runs entrance easing, damped pointer eye/head/torso tracking, organic idle breathing/weight shift, randomized double-blinking, hover right-arm wave + smile/brow lift, and `prefers-reduced-motion` static safe pose.
- **Cleanup Lifecycle**:
  - `CharacterCanvas` unmount disposes `rig` (all textures, geometries, materials), floor mesh, PMREM environment target, `ResizeObserver`, listeners, and `WebGLRenderer`.

---

## 4. Quality, Testing & Knowledge Graph Tools

- **ESLint 9 Flat Config** (`eslint.config.js`): TypeScript strictness, React Hooks, React Refresh, `jsx-a11y`, and `eslint-plugin-security`.
- **Vitest + Testing Library + `axe-core`**: Runs headless component, animation unit, config schema, and WCAG automated audits (`npm run test`).
- **OWASP Security Check** (`scripts/security-check.mjs`): Scans source/HTML for unsafe DOM APIs, inline scripts, secret patterns, and runs `npm audit --audit-level=high`.
- **Graphify (`0.9.110`)**:
  - `graphify extract . --code-only` — AST extraction into `graphify-out/graph.json`
  - `graphify update .` — Incremental AST refresh (no LLM required)
  - `graphify query "<q>"` / `graphify explain "<symbol>"` / `graphify affected "<symbol>"`
  - `graphify god-nodes` / `graphify tree` / `graphify export callflow-html`
