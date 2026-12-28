# Five Engineering Roles & Specialized Collaboration Playbook

Operational reference for coordinating **Design**, **Architect**, **Developer**, **QA**, and **Deploy** engineers across every feature or iteration cycle.

---

## 1. Role Definitions & Ownership

| Role | Primary Focus | Core Artifacts Owned | Sign-Off Authority |
| :--- | :--- | :--- | :--- |
| **1. Design Engineer** | Aesthetics, typography, palette, lighting mood, motion curves, responsive balance, WCAG visual contrast | `src/styles/tokens.css`, `src/styles/hero.css`, `src/config/heroConfig.ts` | Visual & UX polish sign-off |
| **2. Architect** | SOLID boundaries, ADRs, Three.js vs DOM decoupling, bundle & frame-time budgets, `graphify` dependency health | `AGENTS.md`, `agents/Decision.md`, `vite.config.ts`, typed interfaces | Architecture & dependency sign-off |
| **3. Developer** | Modular React/TS/Three.js implementation, procedural textures, rig kinematics, resource disposal, OWASP code hygiene | `src/components/*`, `src/three/*`, `agents/Memory.md` | Implementation completeness |
| **4. QA Engineer** | Automated unit, component & `axe-core` tests, ESLint (`jsx-a11y`, `security`), desktop/mobile visual & reduced-motion checks | `src/__tests__/*`, `eslint.config.js`, `vitest.config.ts` | **Veto** on failing tests/a11y/bugs |
| **5. Deploy Engineer** | CI/CD pipeline, static OWASP security scan, `npm audit`, CSP/HTTP headers, production build & release readiness | `.github/workflows/ci.yml`, `scripts/security-check.mjs`, `public/_headers`, `vercel.json` | **Veto** on security/build failures |

---

## 2. RACI Matrix

*(R = Responsible, A = Accountable, C = Consulted, I = Informed)*

| Activity | Design | Architect | Developer | QA | Deploy |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Typography, colors & motion spec | **R / A** | C | C | C | I |
| Module boundaries & ADRs | C | **R / A** | C | I | C |
| Feature code & 3D character rig | C | C | **R / A** | I | I |
| Automated tests & `axe-core` a11y | C | I | C | **R / A** | I |
| Security scan, headers & CI release | I | C | C | C | **R / A** |

---

## 3. Collaboration Workflow & Handoff Gates

```text
[1. Design + Architect Spec]
        │  (Update Decision.md if structural/visual contract changes)
        ▼
[2. Developer Implementation]
        │  (Run `npm run typecheck` + `npm run lint` + `graphify update .`)
        ▼
[3. QA Engineer Verification]
        │  (Run `npm run test` + `axe-core` + desktop/mobile/reduced-motion review)
        ▼
[4. Deploy Engineer Release Gate]
        │  (Run `npm run check` + preview `dist/` + verify headers/CI)
        ▼
   [Production Ready]
```

### Standard Handoff Checklist Note
When handing off work between roles, summarize cleanly in 4 lines:
1. **Changed**: Files and symbols modified (`graphify` impact verified).
2. **Decisions / Memory**: Any ADR added to `agents/Decision.md` or invariant updated in `agents/Memory.md`.
3. **Checks Run**: Exact status of `typecheck`, `lint`, `test`, `security`, `build`.
4. **Known Gaps / Next Role Action**: E.g., live browser inspection prerequisite (`chrome://inspect/#remote-debugging`) or manual smoke step.
