# Memory.md — Project Knowledge & Important Context

Living operational memory for `d:\Projects\Portfolio`. Update this file whenever architecture, coordinates, contracts, or environment capabilities change.

---

## 1. Project Identity & Scope

- **Project**: Personal Portfolio Website — Page 1 monochrome obsidian **Dot-Portrait Hero** (`ParticleHero.tsx` + `ParticlePortraitCanvas.tsx`): `dot → ! → ANKUSH → PORTFOLIO` metallic-silver intro followed by thousands of fine luminous dots swirling from starlight into Ankush's real suit cutout (`public/images/ankush-portrait.webp`, compressed `30.6 KB` from `images/ankush.png`) with interactive cursor ripple. Subsequent pages intentionally deferred pending user approval.
- **Primary Visual Direction**: Deep obsidian studio spotlight (`#030406` radial glow), metallic silver-chrome display typography (`#FFFFFF → #4C5461`), crisp monochrome halftone stipple portrait with subtle original tie/photo tint.
- **Editable Placeholder Entrypoints**: `src/config/heroConfig.ts` (`HERO_CONFIG`) and `src/config/aboutStudio.ts` (`ABOUT_CHAPTERS_CONFIG` + `/images/profile-placeholder.svg`).

---

## 2. Repository Module Map

```text
d:\Projects\Portfolio\
├── AGENTS.md                        # Root auto-discovered governance rules
├── agents/                          # Engineering charter, memory, decisions, workflow
│   ├── Agents.md
│   ├── Memory.md
│   ├── Decision.md
│   └── Workflow.md
├── references/                      # Technical & role reference documentation
├── scripts/
│   └── security-check.mjs           # Automated static OWASP + secret scan + npm audit
├── public/
│   ├── _headers                     # Production OWASP security headers (Cloudflare/Netlify)
│   ├── fonts/
│   │   ├── portfolio-logo.svg       # Clean extracted 9-path vector lettering from 3D model/PortFolio.svg
│       ├── boy-idle.glb             # Mixamo Breathing Idle rigged boy model
│       ├── boy-walk.glb             # Mixamo Walking clip (locked in-place at runtime)
│       ├── boy-run.glb              # Mixamo Running clip (locked in-place at runtime)
│       ├── boy-sit.glb              # Mixamo Sitting clip (LoopOnce + clampWhenFinished)
│       └── Texture.png              # Atlas albedo texture (glTF flipY = false)
├── vercel.json                      # Production OWASP security headers (Vercel)
├── src/
│   ├── config/
│   │   ├── heroConfig.ts            # All editable hero text, labels, nav, monogram
│   │   └── aboutStudio.ts           # Editable 5-chapter About experience content & portrait
│   ├── styles/
│   │   ├── tokens.css               # Color palette, font variables, motion easing
│   │   ├── hero.css                 # Layout, atmospheric lighting, responsive breakpoints
│   │   ├── transition.css           # Spotlight veil & horizon hairline
│   │   └── aboutExperience.css      # 5-chapter parallax layout, timeline, glass nodes, hobbies
│   ├── components/
│   │   ├── AboutExperience.tsx      # 5-chapter Story/Toolkit/Mindset/Beyond/Currently UI
│   │   ├── HeroSection.tsx          # Root orchestrator, reduced-motion & rAF parallax
│   │   ├── HeroBackground.tsx       # Diagonal studio beams, spotlight, vignette, grain
│   │   ├── HeroTypography.tsx       # Split/unified PORTFOLIO wordmark + cast shadow + labels
│   │   ├── Navbar.tsx               # Top-left monogram + top-right nav + mobile toggle
│   │   ├── ScrollIndicator.tsx      # Bottom-center "SCROLL TO EXPLORE" cue
│   │   ├── SocialRail.tsx           # Left-edge floating glassmorphic social icon rail
│   │   ├── OpeningReveal.tsx        # Silk darkroom monogram sweep dissolving into 3D reveal
│   │   └── CharacterCanvas.tsx      # Three.js renderer, lighting, raycaster, a11y canvas
│   └── three/
│       ├── createCharacter.ts       # GLTF + Texture loader, scale normalization, sanitized Mixamo bones
│       ├── createWordmark3D.ts      # Extruded 3D PORT & FOLIO TextGeometry meshes
│       └── characterAnimation.ts    # Breathing Idle/Walk/Run/Sit mixer + 3D T/F contact choreography
└── graphify-out/                    # AST knowledge graph & interactive HTML callflows
```

---

## 3. Critical Technical Invariants (Do Not Break)

### 3.1 Three.js Character Coordinate & Rig Contract
- **Assets**: Compressed offline via `scripts/optimize-character-assets.mjs` (leaving untouched source FBX/PNG files in `3D model/2nd Boy/`) into `/models/boy2-desktop.glb` (`2,045 KB`, indexed `29,461` verts / `50,000` tris + `idle` clip), `/models/boy2-mobile.glb` (`791 KB`, UV-aware vertex-clustered `10,139` verts / `16,445` tris + `idle` clip), lazy-loaded animation-only clips (`/models/boy2-walk.anim.json` `35 KB`, `/models/boy2-run.anim.json` `22 KB`, `/models/boy2-sit.anim.json` `133 KB`), and WebP PBR textures in `/models/boy2/` (`base.webp` `2048px` `182 KB`, `base-mobile.webp` `512px` `26 KB`, `normal.webp` `512px` `45 KB`, `roughness.webp` `512px` `12 KB`, `metalic.webp` `512px` `31 KB`). Mobile skips normal/roughness/metalness maps and shadows for lean GPU budgets.
- **UV Orientation & PBR Preservation**: Exported GLBs carry zero embedded textures, preserving original OpenGL UVs (`flipY = true` on external `TextureLoader` WebP maps matches FBX texel-for-texel), with `base.webp`/`base-mobile.webp` in `THREE.SRGBColorSpace` and `normal.webp` / `roughness.webp` / `metalic.webp` in `THREE.NoColorSpace` mapped onto `MeshStandardMaterial` (`roughness: 0.92`, `metalness: 0.25`, `envMapIntensity: 0.65` desktop; simplified `0.88/0.14/0.45` mobile).
- **Floor Plane, Retargeting & Chair Scale**: `loadBoyCharacter` normalizes from `Breathing Idle.fbx` frame `0` skinned `minY..maxY` bounds to `TARGET_HEIGHT = 3.60` with sneaker soles flush at `Y = 0` facing `+Z`, scales oversized palms (`HAND_SCALE = 0.82` on `LeftHand`/`RightHand`), retargets external `Sitting.fbx` / `Running.fbx` `Hips.position` tracks via `retargetHipsPosition()` onto 2nd Boy's ~`98cm` rig, strips horizontal `(X, Z)` walk/run root motion via `lockHipsInPlace()`, and attaches `chair` (`createStudioChair()` grounded at floor `Y = 0`, cushion top `Y = 0.670` flush under 2nd Boy's seated glutes/thighs, backrest up to `Y = 1.84`). Meanwhile `CharacterAnimator.applyHandCurl` smoothly curls fingers into a closed athletic fist during `run` and a relaxed curve during `idle`/`walk` while opening flat during `wave`.
- **3D Wordmark & Bone Coordinate Contract**: `Wordmark3D` loads `public/models/portfolio-logo.svg` via `SVGLoader`, flips Y-down to Y-up winding (`svgShapeToUpY`) with `simplifyClosedContour` RDP decimation (`EPS = 1.6`, `CURVE_DIVISIONS = 3`, `bevelSegments = 1`, keeping beveled glyph geometry crisp at `2,024` triangles / `6,072` verts), sorts the 9 letter glyphs left-to-right (`P -> o -> R -> T -> F -> o -> L -> I -> O` by SVG `centerX`) into individually pivoted `WordmarkLetter` groups sharing two opaque `MeshStandardMaterial`s (zero `transparent` toggles / shader recompiles) plus a mirrored `WordmarkFloorReflection` (with GLSL `onBeforeCompile` quadratic `smoothstep` vertical floor fadeout), soft backlit `WordmarkBackGlow`, `44` floating 3D `AmbientStudioMotes` (`updateAmbientMotes`), and 3-dash `HeroHeadSpark` at `(5.12, 3.36, 0.34)`, and extrudes beveled 3D geometry (`width = 7.45`, `height ≈ 3.054`, floor `Y = 0`, `BASE_Z = -0.46`, `frontZ ≈ -0.053`). `loadBoyCharacter()` loads `idle` + `sit` + textures immediately (omitting `walk` upfront so `onSceneReady` unblocks rapidly); `CharacterCanvas` performs a full warmup `renderer.compile()` + `renderer.render()` behind `OpeningReveal`, renders dual additive cyan floor + sneaker pools, frames `PORTFOLIO` + Boy boldly (`zFit >= 11.1`, `baseLookTarget.y = 1.98` desktop) aligned onto CSS `.hero-bg__floor` horizon, uses `1024x1024` `PCFSoftShadowMap`, `DPR <= 1.5`, and defers `walk` (`3900ms`) + `run` (`5400ms`) FBX parses cleanly past `setRevealProgress` (`firstDelay = 0.3`, `stagger = 0.105`, `letterDuration = 0.78`). `CharacterAnimator` waits behind `T` until `1.04s`, hops smoothly onto `T` (`sitY ≈ 2.43`, `sitX = -0.58`, `sitZ ≈ 0.46` via `applyUprightSitAlignment`), waves "Hii!" 2 full cycles (`1.58s–3.50s`), jumps straight down (`3.97s`) with knee-fold landing impact, walks rightward along `PORTFOLIO` (`5.47s–7.72s`) to outer `O` (`X ≈ 4.445`, `Z = 0.36`, `REST_FACING_Y = -0.24`), and stands straight upright turned slightly left toward `PORTFOLIO`. Selecting interactive `Sit` reveals the studio chair (`Z = 0.56`, rotated via `syncChairTransform`), plays `boy2-sit.fbx` from `t = 0` at `1x`, and keeps torso/head straight upright.
- **GLTFLoader / FBXLoader Node Naming**: Mixamo node names may appear with or without colons (`mixamorig:Head` or `mixamorigHead`); `findMixamoBone` matches both forms.

### 3.2 Performance & Accessibility Invariants
- Zero React `setState` inside `pointermove` or `requestAnimationFrame`.
- `CharacterAnimator` clamps `dt <= 0.05` so tab switches never cause animation spikes.
- `prefers-reduced-motion: reduce` disables DOM parallax, idle sway, `OpeningReveal` curtain, camera dolly, letter stagger, and entrance travel in both CSS and `CharacterAnimator`.
- `OpeningReveal` (`key={revealCycle}`) animates split `Y`/`N` convergence (`openingGlyphIn`), scale charge (`0.96 -> 1.08`), and hairline sweep (`MIN_HOLD_MS = 780`, `FALLBACK_READY_MS = 1250`), then zooms `YN` toward camera (`scale(1 -> 14)`, `750ms`) while fading the backdrop into `PORTFOLIO`, deriving `'hold' | 'exit' | 'done'` cleanly from timer callbacks + `onSceneReady`, firing `onRevealStart` to toggle `.hero-root--revealed` + `CharacterAnimator.setRevealStarted(true)`, and unmounting after `EXIT_DURATION_MS` (`760ms`).

---

## 4. Environment, Tools & Known Constraints

- **Runtime**: Node `v22.17.1`, npm `10.9.2`, Python `3.10.0`, Git `2.49.0.windows.1`, `graphify` `0.9.110`, VS Code (`code`).
- **Not Installed Locally**: `cursor`, `gh`, `docker`.
- **Browser Inspection Note**: `chrome_devtools` MCP requires Google Chrome to be running with remote debugging enabled (`chrome://inspect/#remote-debugging`, generating `DevToolsActivePort` under `%LOCALAPPDATA%\Google\Chrome\User Data\`).
- **Graphify Hubs**: Core high-degree abstractions identified via `graphify god-nodes` are `CharacterAnimator` (9 edges), `createPixarCharacter()` (9 edges), `HeroSection()` (8 edges), and `CharacterCanvas()` (7 edges), with `0` import cycles.
