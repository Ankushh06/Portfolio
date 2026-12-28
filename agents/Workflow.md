# Workflow.md — Development, Testing, Debugging & Deployment Workflow

Operational runbook for all five engineering roles working on `d:\Projects\Portfolio`.

---

## 1. Daily Development Workflow

### Setup & Local Preview
```bash
npm install
npm run dev
```
- Opens Vite dev server at `http://localhost:5173`.
- Edit hero copy, labels, monogram, or nav items in `src/config/heroConfig.ts`.
- Edit theme palette or fonts in `src/styles/tokens.css` and `index.html`.

### Branch & Change Flow
1. **Plan & Record**: For architectural or visual-direction changes, record the decision in `agents/Decision.md` before coding.
2. **Implement**: Developer builds modular, SOLID-compliant code within `src/` while maintaining resource cleanup and `prefers-reduced-motion` parity.
3. **Update Knowledge Graph** (when adding/renaming files or symbols):
   ```bash
   graphify update .
   graphify god-nodes
   ```
4. **Update Memory**: Record any new coordinate invariants or architectural caveats in `agents/Memory.md`.

---

## 2. Automated Testing & Quality Gate Workflow

Run individual checks during development:

| Check | Command | What It Validates |
| :--- | :--- | :--- |
| Type Check | `npm run typecheck` | Strict TypeScript (`tsc -b --noEmit`) across app & node configs |
| Lint + A11y + Security | `npm run lint` | ESLint 9 rules, React hooks, `jsx-a11y`, `eslint-plugin-security` |
| Unit & A11y Tests | `npm run test` | Vitest + Testing Library + `axe-core` WCAG accessibility checks |
| Security Scan | `npm run security` | OWASP static anti-pattern check + `npm audit --audit-level=high` |
| Production Build | `npm run build` | Type check + Vite optimized production bundle (`dist/`) |
| **Full Gate** | `npm run check` | Runs all 5 gates sequentially — required before merge/deploy |

Watch mode during TDD:
```bash
npm run test:watch
```

---

## 3. Debugging Workflow

### 3.1 3D Scene / Character Rig Issues
- **Character not visible or blank canvas**:
  - Check DevTools console for WebGL errors or context loss (`webglcontextlost`).
  - Confirm `CharacterCanvas` container has non-zero `clientWidth` / `clientHeight` (`ResizeObserver`).
- **Clipping or joint rotation bugs**:
  - Trace Three.js `'XYZ'` Euler order mathematically (`R = Rx * Ry * Rz`) or verify local pivot coordinates against floor `Y = 0` (`agents/Memory.md` section 3.1).
  - Verify `CharacterAnimator.update` receives normalized pointer `[-1, 1]` and clamped `dt`.
- **Chest decal or eye socket z-fighting**:
  - Check `polygonOffset`, vertex radial offset, and socket recess depth in `src/three/createCharacter.ts`.

### 3.2 Layout & Responsiveness Issues
- Inspect across desktop (`1440×900`), tablet (`1024×768`), and mobile (`390×844` / `360×740`).
- Verify `document.documentElement.scrollWidth <= window.innerWidth` (no horizontal overflow).
- Verify reduced-motion parity by toggling OS/DevTools `prefers-reduced-motion: reduce`.

### 3.3 Live Browser Inspection via Chrome DevTools MCP
1. Ensure Google Chrome is running.
2. Enable remote debugging at `chrome://inspect/#remote-debugging`.
3. Verify `DevToolsActivePort` exists in `%LOCALAPPDATA%\Google\Chrome\User Data\`.
4. Start `npm run dev` and inspect layout, FPS, console, and hover/pointer interactions.

### 3.4 Dependency / Architecture Debugging via Graphify
```bash
graphify query "How does <Symbol> connect to the scene?"
graphify affected "<ChangedSymbol>"
graphify explain "<Symbol>"
```

---

## 4. Deployment Workflow (Deploy Engineer)

### Pre-Deployment Checklist
1. Run `npm run check` — 100% pass (zero warnings/errors/vulnerabilities).
2. Run `npm run preview` and smoke-test `dist/` locally.
3. Verify production security headers are active in hosting configuration:
   - Cloudflare Pages / Netlify: `public/_headers`
   - Vercel: `vercel.json`
4. Verify CI workflow `.github/workflows/ci.yml` is green on target branch.

### Build & Deploy Artifacts
- Output directory: `dist/` (static SPA bundle with split `three` vendor chunk).
- Hosting targets: Vercel (`vercel.json` included), Netlify/Cloudflare Pages (`public/_headers` included), or any static CDN serving `dist/index.html` over HTTPS.

### Post-Deploy & Rollback
- Verify live site over HTTPS: check response headers (`Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`), WebGL canvas rendering, font loading, and mobile viewport fit.
- **Rollback**: Redeploy previous immutable release tag / hosting deployment snapshot immediately if runtime WebGL crash, CSP block, or layout regression is observed.
