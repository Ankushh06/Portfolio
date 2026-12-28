# Ankush Kumar Singh — Portfolio

Minimal monochrome portfolio built with **React 19**, **TypeScript**, and **Vite**:

- **Hero**: `$ → ANKU$H → PORTFOLIO` kinetic intro over an interactive Canvas 2D halftone portrait that exits with a radial comet fly-past on scroll.
- **Projects**: 3D split-flap `PORTFOLIO → PROJECTS` transition leading into a tactile **Book Flip** bookshelf — hover spines to pull covers out, click to lift a hardcover off the shelf and open it, hover the bottom corner for a dog-ear fold, and scroll/drag smoothly to flip pages with soft gravity physics.

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

- Edit identity, nav items, and contact email in [`src/config/heroConfig.ts`](./src/config/heroConfig.ts).
- Edit projects, covers, preview photos, and HTTPS links in [`src/config/projectsConfig.ts`](./src/config/projectsConfig.ts) (assets live in `public/images/projects/`).

---

## Checks & Production Build

```bash
npm run check
```

Runs `typecheck`, `lint` (`--max-warnings=0`), Vitest + `axe-core` accessibility tests, static OWASP scan + `npm audit`, and `vite build` into `dist/`.

---

## Deploy to GitHub & Vercel

1. Push this repository to GitHub:
   ```bash
   git init -b main
   git add .
   git commit -m "Initial portfolio release"
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git push -u origin main
   ```
2. Import the GitHub repository in **Vercel** — [`vercel.json`](./vercel.json) configures Vite (`npm run build` → `dist/`) and strict OWASP security headers automatically.
