import { useEffect, useRef, type RefObject } from 'react';

interface ParticlePortraitCanvasProps {
  /** Path inside public/ to the transparent portrait cutout. */
  imageUrl?: string;
  /** When true, dots magnetize from drifting starfield into Ankush's portrait. */
  assemble: boolean;
  /** Increment to burst dots back out and replay the slow formation. */
  replayNonce: number;
  reducedMotion: boolean;
  /** Continuous 0..1 scroll progress ref; particles dissolve & pause completely past screen 1. */
  scrollProgressRef?: RefObject<number>;
}

interface DotParticle {
  tx: number;
  ty: number;
  x: number;
  y: number;
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  delay: number;
  seed: number;
  isStarOnly: boolean;
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function seededRand(i: number): number {
  const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * Samples a transparent portrait WebP into crisp halftone stipple dots (edge-boosted so dark
 * hair and tailored suit contours stay unmistakable on an obsidian studio backdrop).
 */
function samplePortraitDots(
  img: HTMLImageElement,
  viewW: number,
  viewH: number,
  isMobile: boolean
): DotParticle[] {
  const targetH = Math.min(viewH * (isMobile ? 0.68 : 0.86), isMobile ? 570 : 790);
  const aspect = img.naturalWidth / Math.max(img.naturalHeight, 1);
  // Allow slight shoulder bleed on narrow phones so the wider cutout stays anchored below the wordmark
  const targetW = Math.min(targetH * aspect, viewW * (isMobile ? 1.18 : 0.96));
  const finalH = targetW / Math.max(aspect, 0.01);

  const sampleW = Math.max(120, Math.round(targetW));
  const sampleH = Math.max(140, Math.round(finalH));

  const off = document.createElement('canvas');
  off.width = sampleW;
  off.height = sampleH;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];

  ctx.drawImage(img, 0, 0, sampleW, sampleH);
  const data = ctx.getImageData(0, 0, sampleW, sampleH).data;

  const drawLeft = (viewW - targetW) * 0.5;
  const drawTop = viewH - finalH;
  const step = isMobile ? 6 : 4;
  const particles: DotParticle[] = [];

  const getLum = (x: number, y: number): number => {
    const cx = Math.max(0, Math.min(sampleW - 1, x));
    const cy = Math.max(0, Math.min(sampleH - 1, y));
    const idx = (cy * sampleW + cx) * 4;
    if (data[idx + 3] < 80) return -1;
    return (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255;
  };

  let idxSeed = 1;
  for (let y = 0; y < sampleH; y += step) {
    for (let x = 0; x < sampleW; x += step) {
      const i = (y * sampleW + x) * 4;
      const a = data[i + 3];
      if (a < 110) continue;

      const rr = data[i];
      const gg = data[i + 1];
      const bb = data[i + 2];
      const lum = (0.299 * rr + 0.587 * gg + 0.114 * bb) / 255;

      const rLum = getLum(x + step, y);
      const dLum = getLum(x, y + step);
      const lLum = getLum(x - step, y);
      const uLum = getLum(x, y - step);
      const isSilhouette = rLum < 0 || dLum < 0 || lLum < 0 || uLum < 0;
      const edge =
        Math.abs(lum - Math.max(0, rLum)) +
        Math.abs(lum - Math.max(0, dLum)) +
        (isSilhouette ? 0.42 : 0);

      const keepProb = isSilhouette
        ? 0.98
        : lum > 0.24
          ? 0.98
          : lum > 0.08
            ? 0.84
            : 0.6 + edge * 1.2;
      const rnd = seededRand(idxSeed++);
      if (rnd > keepProb) continue;

      const boost = Math.min(1, Math.pow(lum, 0.62) * 1.22 + edge * 0.62);
      const mono = 82 + boost * 173;
      const r = Math.round(mono * 0.66 + rr * 0.34);
      const g = Math.round(mono * 0.66 + gg * 0.34);
      const b = Math.round(mono * 0.64 + bb * 0.36 + 12);

      const jitterX = (seededRand(idxSeed + 17) - 0.5) * step * 0.72;
      const jitterY = (seededRand(idxSeed + 53) - 0.5) * step * 0.72;
      const tx = drawLeft + x + jitterX;
      const ty = drawTop + y + jitterY;

      const ox = seededRand(idxSeed + 101) * viewW;
      const oy = seededRand(idxSeed + 211) * viewH;

      const dxC = x / sampleW - 0.5;
      const dyC = y / sampleH - 0.32;
      const radial = Math.min(1, Math.hypot(dxC, dyC) * 1.25);
      const delay = radial * 0.42 + seededRand(idxSeed + 307) * 0.35;

      // Quantize colors into steps of 16 so rAF reuses prebuilt fillStyle strings with zero GC churn
      const q = (v: number) => Math.min(255, Math.round(v / 16) * 16);
      const color = `rgb(${q(r)},${q(g)},${q(b)})`;

      particles.push({
        tx,
        ty,
        x: ox,
        y: oy,
        ox,
        oy,
        vx: 0,
        vy: 0,
        size: isSilhouette ? 1.8 : 1.25 + boost * (isMobile ? 1.5 : 1.55),
        color,
        alpha: Math.min(1, (isSilhouette ? 0.8 : 0.4) + boost * 0.6),
        delay,
        seed: seededRand(idxSeed + 409) * Math.PI * 2,
        isStarOnly: false,
      });
    }
  }

  // Group portrait dots by quantized color to avoid thousands of fillStyle switches/frame
  particles.sort((a, b) => (a.color < b.color ? -1 : a.color > b.color ? 1 : 0));

  // Ambient hero stardust dots (also fade cleanly away on exit from screen 1)
  const starCount = isMobile ? 80 : 160;
  for (let s = 0; s < starCount; s++) {
    const ox = seededRand(5000 + s * 3) * viewW;
    const oy = seededRand(6000 + s * 7) * viewH;
    const bright = seededRand(7000 + s * 11);
    particles.push({
      tx: ox,
      ty: oy,
      x: ox,
      y: oy,
      ox,
      oy,
      vx: 0,
      vy: 0,
      size: 0.7 + bright * 1.15,
      color: 'rgb(224,232,244)',
      alpha: 0.12 + bright * 0.36,
      delay: 0,
      seed: bright * Math.PI * 2,
      isStarOnly: true,
    });
  }

  return particles;
}

export function ParticlePortraitCanvas({
  imageUrl = '/images/ankush-portrait.webp?v=2',
  assemble,
  replayNonce,
  reducedMotion,
  scrollProgressRef,
}: ParticlePortraitCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const assembleRef = useRef(assemble);
  const reducedRef = useRef(reducedMotion);
  const assemblyStartRef = useRef<number>(0);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });

  useEffect(() => {
    assembleRef.current = assemble;
    if (assemble) {
      assemblyStartRef.current = performance.now();
    }
  }, [assemble, replayNonce]);

  useEffect(() => {
    reducedRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let disposed = false;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles: DotParticle[] = [];
    let loadedImg: HTMLImageElement | null = null;
    let lastReplay = replayNonce;
    let clearedPastHero = false;
    let rafId = 0;
    let renderFrame: FrameRequestCallback | null = null;

    const rebuild = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width || window.innerWidth;
      height = rect.height || window.innerHeight;
      const isMobile = width <= 900;
      dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      clearedPastHero = false;

      if (loadedImg) {
        particles = samplePortraitDots(loadedImg, width, height, isMobile);
        if (reducedRef.current) {
          for (const p of particles) {
            p.x = p.tx;
            p.y = p.ty;
          }
        }
      }
      if (renderFrame && !rafId && !disposed) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (disposed) return;
      loadedImg = img;
      rebuild();
    };
    img.src = imageUrl;

    rebuild();
    const ro = new ResizeObserver(rebuild);
    ro.observe(canvas);

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      };
    };
    const onLeave = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    let lastTime = performance.now();
    const startClock = lastTime;
    // Reusable flat buffers — zero GC allocations per frame during comet exit
    const tailFar: number[] = [];
    const tailMid: number[] = [];
    const tailNear: number[] = [];
    const cometHeads: number[] = [];

    renderFrame = (now: number) => {
      rafId = 0;
      const isReduced = reducedRef.current;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsed = (now - startClock) * 0.001;

      if (replayNonce !== lastReplay) {
        lastReplay = replayNonce;
        clearedPastHero = false;
        for (const p of particles) {
          if (!p.isStarOnly) {
            p.x = p.ox;
            p.y = p.oy;
            p.vx = 0;
            p.vy = 0;
          }
        }
      }

      const scrollP = isReduced ? 0 : clamp01(scrollProgressRef?.current ?? 0);
      const exitFade = smoothstep(0.03, 0.42, scrollP);

      // Stop drawing completely once every particle & comet tail has physically passed the viewport edges
      if (!isReduced && exitFade >= 0.999) {
        if (!clearedPastHero) {
          ctx.clearRect(0, 0, width, height);
          clearedPastHero = true;
        }
        if (renderFrame) rafId = requestAnimationFrame(renderFrame);
        return;
      }
      clearedPastHero = false;

      ctx.clearRect(0, 0, width, height);
      if (particles.length === 0) return;

      const isAssembling = assembleRef.current;
      const assembleSec = isAssembling ? Math.max(0, (now - assemblyStartRef.current) * 0.001) : 0;
      const ptr = pointerRef.current;
      const repelRadius = width <= 720 ? 28 : 42;
      const repelSq = repelRadius * repelRadius;
      const maxOffset = width <= 720 ? 6 : 9;
      const maxOffsetSq = maxOffset * maxOffset;
      const cx = width * 0.5;
      const cy = height * 0.46;
      let lastColor = '';
      // Reset preallocated 3-tier comet buffers (zero per-frame allocations)
      tailFar.length = 0;
      tailMid.length = 0;
      tailNear.length = 0;
      cometHeads.length = 0;
      const pushComet = (x: number, y: number, accel: number, alpha: number, headSize: number) => {
        if (accel < 0.04 || alpha < 0.05 || cometHeads.length >= 1200) return;
        const len = 0.16 + Math.min(0.42, accel * 0.34);
        const dx = x - cx;
        const dy = y - cy;
        const x0 = x - dx * len;
        const y0 = y - dy * len;
        // Skip only after the entire tail has cleared the viewport edges
        if (
          (x < -40 && x0 < -40) ||
          (x > width + 40 && x0 > width + 40) ||
          (y < -40 && y0 < -40) ||
          (y > height + 40 && y0 > height + 40)
        ) {
          return;
        }
        const x1 = x - dx * (len * 0.48);
        const y1 = y - dy * (len * 0.48);
        const x2 = x - dx * (len * 0.16);
        const y2 = y - dy * (len * 0.16);
        tailFar.push(x0, y0, x1, y1);
        tailMid.push(x1, y1, x2, y2);
        tailNear.push(x2, y2, x, y);
        cometHeads.push(x, y, headSize * (1.8 + accel * 0.8));
      };
      // Project every dot past the edges (even center dots get a clean radial lane instead of vanishing)
      const projectPass = (baseX: number, baseY: number, seed: number, accel: number): [number, number] => {
        const dx = baseX - cx;
        const dy = baseY - cy;
        const dist = Math.hypot(dx, dy);
        const ux = dist > 2 ? dx / dist : Math.cos(seed);
        const uy = dist > 2 ? dy / dist : Math.sin(seed);
        const push = dist * (1 + accel * 4.5) + accel * Math.max(width, height) * 1.45;
        return [cx + ux * push, cy + uy * push];
      };
      const kExit = 1 - Math.exp(-9 * dt);
      const kIdle = 1 - Math.exp(-10 * dt);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        let alpha = p.alpha;
        let drawSize = p.size;

        if (p.isStarOnly) {
          if (!isReduced) {
            const baseX = p.ox + Math.sin(elapsed * 0.25 + p.seed) * 14;
            const baseY = p.oy + Math.cos(elapsed * 0.2 + p.seed) * 10;
            if (exitFade > 0.001) {
              const lag = (p.seed / (Math.PI * 2)) * 0.28;
              const u = clamp01((exitFade - lag) / (1 - lag));
              const accel = u * u * (0.35 + 0.65 * u);
              const [destX, destY] = projectPass(baseX, baseY, p.seed, accel);
              p.x = destX;
              p.y = destY;
              drawSize = p.size * (1 + accel * 2.8);
              // Stay bright all the way past the viewport edge (no mid-air fade-out)
              alpha = Math.min(1, p.alpha * (isAssembling ? 0.92 : 0.56) * (1 + accel * 0.4));
              if (i % 2 === 0) pushComet(p.x, p.y, accel, alpha, drawSize);
            } else {
              p.x = baseX;
              p.y = baseY;
              alpha = p.alpha * (isAssembling ? 0.78 : 0.45);
            }
          } else {
            alpha = p.alpha * (isAssembling ? 0.78 : 0.45);
          }
        } else if (isReduced) {
          p.x = p.tx;
          p.y = p.ty;
        } else if (!isAssembling) {
          p.x = p.ox + Math.sin(elapsed * 0.35 + p.seed) * 18;
          p.y = p.oy + Math.cos(elapsed * 0.3 + p.seed) * 14;
          alpha *= 0.22;
        } else {
          // Thin non-comet portrait dots late in exit to keep 60fps while dots fly offscreen
          if (exitFade > 0.65 && i % 2 === 1) continue;

          const localU = Math.min(1, Math.max(0, (assembleSec - p.delay) / 1.55));
          const ease = 1 - Math.pow(1 - localU, 3);
          const breathX = Math.sin(elapsed * 0.85 + p.seed) * (localU >= 1 ? 0.5 : 4.5 * (1 - ease));
          const breathY = Math.cos(elapsed * 0.72 + p.seed) * (localU >= 1 ? 0.5 : 4.5 * (1 - ease));

          const baseX = p.ox + (p.tx - p.ox) * ease + breathX;
          const baseY = p.oy + (p.ty - p.oy) * ease + breathY;

          if (exitFade > 0.001) {
            const lag = (p.seed / (Math.PI * 2)) * 0.22 + Math.min(0.1, p.delay * 0.12);
            const u = clamp01((exitFade - lag) / (1 - lag));
            const accel = u * u * (0.35 + 0.65 * u);
            const [destX, destY] = projectPass(baseX, baseY, p.seed, accel);
            p.x += (destX - p.x) * kExit;
            p.y += (destY - p.y) * kExit;
            p.vx = 0;
            p.vy = 0;
            drawSize = p.size * (1 + accel * 2.4);
            // Brighten slightly as particles rush past the lens instead of vanishing early
            alpha = Math.min(1, p.alpha * (0.28 + 0.72 * ease) * (1 + accel * 0.35));
            if (i % 28 === 0) {
              pushComet(p.x, p.y, accel, alpha, drawSize);
            }
          } else {
            if (ptr.active && ease > 0.35) {
              const dx = p.x - ptr.x;
              const dy = p.y - ptr.y;
              const dSq = dx * dx + dy * dy;
              if (dSq < repelSq && dSq > 0.01) {
                const d = Math.sqrt(dSq);
                const force = ((repelRadius - d) / repelRadius) * 22 * dt;
                p.vx += (dx / d) * force;
                p.vy += (dy / d) * force;
              }
            }

            let nextX = p.x + (baseX - p.x) * kIdle + p.vx;
            let nextY = p.y + (baseY - p.y) * kIdle + p.vy;
            if (ease >= 0.9) {
              const offsetX = nextX - baseX;
              const offsetY = nextY - baseY;
              const offsetSq = offsetX * offsetX + offsetY * offsetY;
              if (offsetSq > maxOffsetSq) {
                const scale = maxOffset / Math.sqrt(offsetSq);
                nextX = baseX + offsetX * scale;
                nextY = baseY + offsetY * scale;
              }
            }
            p.x = nextX;
            p.y = nextY;
            p.vx *= 0.72;
            p.vy *= 0.72;
            alpha = p.alpha * (0.28 + 0.72 * ease);
          }
        }

        if (alpha <= 0.03) continue;
        if (p.x < -30 || p.x > width + 30 || p.y < -30 || p.y > height + 30) continue;
        if (lastColor !== p.color) {
          lastColor = p.color;
          ctx.fillStyle = p.color;
        }
        ctx.globalAlpha = Math.min(1, alpha);
        ctx.fillRect(p.x - drawSize * 0.5, p.y - drawSize * 0.5, drawSize, drawSize);
      }

      if (tailFar.length > 0) {
        // Fade tails in smoothly at launch only — stay crisp until every tail clears the viewport edge
        const tailAlpha = Math.min(1, exitFade * 3.5);
        ctx.lineCap = 'butt';

        const strokeTier = (pts: number[], color: string, lineWidth: number, tierAlpha: number) => {
          ctx.beginPath();
          for (let s = 0; s < pts.length; s += 4) {
            ctx.moveTo(pts[s], pts[s + 1]);
            ctx.lineTo(pts[s + 2], pts[s + 3]);
          }
          ctx.strokeStyle = color;
          ctx.lineWidth = lineWidth;
          ctx.globalAlpha = tierAlpha * tailAlpha;
          ctx.stroke();
        };

        strokeTier(tailFar, 'rgb(138,182,244)', 1.0, 0.28);
        strokeTier(tailMid, 'rgb(198,224,255)', 2.0, 0.52);
        strokeTier(tailNear, 'rgb(245,250,255)', 3.2, 0.86);

        // Single batched halo pass + single batched core pass (constant globalAlpha = zero batch flushes)
        ctx.fillStyle = 'rgb(218,236,255)';
        ctx.globalAlpha = 0.24 * tailAlpha;
        for (let h = 0; h < cometHeads.length; h += 3) {
          const hx = cometHeads[h];
          const hy = cometHeads[h + 1];
          const hr = cometHeads[h + 2];
          if (hx < -40 || hx > width + 40 || hy < -40 || hy > height + 40) continue;
          ctx.fillRect(hx - hr * 0.5, hy - hr * 0.5, hr, hr);
        }
        ctx.fillStyle = 'rgb(255,255,255)';
        ctx.globalAlpha = 0.9 * tailAlpha;
        for (let h = 0; h < cometHeads.length; h += 3) {
          const hx = cometHeads[h];
          const hy = cometHeads[h + 1];
          const hr = Math.max(2, cometHeads[h + 2] * 0.45);
          if (hx < -40 || hx > width + 40 || hy < -40 || hy > height + 40) continue;
          ctx.fillRect(hx - hr * 0.5, hy - hr * 0.5, hr, hr);
        }
      }
      ctx.globalAlpha = 1;
      // Draw static reduced/mobile portrait once and stop the rAF loop until resize/image load
      if (renderFrame && (!isReduced || particles.length === 0)) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [imageUrl, replayNonce, scrollProgressRef]);

  return (
    <canvas
      ref={canvasRef}
      className="dot-portrait-canvas"
      aria-label="Interactive halftone dot portrait of Ankush Kumar Singh"
      role="img"
    />
  );
}
