# Technical References & Operational Index (`/references`)

This folder holds technical manuals, architecture references, security/accessibility checklists, and role playbooks for operating `d:\Projects\Portfolio`.

---

## 1. Reference Guides

- [tech-stack.md](./tech-stack.md) — Complete runtime, frontend, Three.js, testing, linting, and `graphify` CLI technical reference.
- [standards-solid-owasp-a11y.md](./standards-solid-owasp-a11y.md) — Concrete SOLID patterns, OWASP Top 10 security controls, WCAG 2.2 AA rules, and production readiness checks.
- [roles-and-collaboration.md](./roles-and-collaboration.md) — Detailed playbooks, RACI matrix, and handoff gates for the 5 engineering roles (Design, Architect, Developer, QA, Deploy).

---

## 2. Environment Inventory (Inspected Baseline)

### Repository Stack
- **Framework**: React `19.1.0` + TypeScript `~5.8.3` + Vite `6.3.5`
- **3D Engine**: Three.js `^0.175.0` (`RoomEnvironment`, `RoundedBoxGeometry`, `ACESFilmicToneMapping`)
- **Quality & Security**: ESLint 9 (`typescript-eslint`, `react-hooks`, `react-refresh`, `jsx-a11y`, `security`), Vitest + React Testing Library + `jsdom` + `axe-core`, custom OWASP static check (`scripts/security-check.mjs`), GitHub Actions CI (`.github/workflows/ci.yml`)

### Local Tools & Runtimes
- **Node.js**: `v22.17.1`
- **npm**: `10.9.2`
- **Python / pip**: `3.10.0` / `21.2.3`
- **Git**: `2.49.0.windows.1`
- **Graphify**: `0.9.110` (`graphify` CLI + `graphify-mcp`)
- **Editor**: VS Code (`code`)

### Antigravity Skills & Capabilities
- **Customization & Guide**: `agy-customizations`, `antigravity-guide`
- **Workflows & Automation**: `automation`, `run-workflow`, `migrate-workflows`, `migrate-agent-settings`
- **Plugins & UI**: `plugin`, `mcp-app-development`, `ui-plugin-navigation`, `generative_ui`, `conversations`
- **Multi-Agent Subagents**: `self`, `research`, `browser`, `image-generator` (plus `swarm_monitor` / `swarm_pane` when inside `/swarm`)

---

## 3. Quick Start Operational Scaffold

```bash
# 1. Start local development
npm run dev

# 2. Run all automated quality, security, and build checks
npm run check

# 3. Refresh AST knowledge graph after code changes
graphify update .
graphify god-nodes
```
