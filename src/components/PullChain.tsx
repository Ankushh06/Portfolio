import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';

interface PullChainProps {
  /** Drops down smoothly once user reaches Projects (stays visible from Projects downward). */
  visible: boolean;
  daylight: boolean;
  reducedMotion: boolean;
  onToggle: () => void;
}

interface RopeNode {
  x: number;
  y: number;
  px: number;
  py: number;
}

const ANCHOR_X = 52;
const NODE_COUNT = 17;
const SEG_LEN = 12;
const REST_Y = (NODE_COUNT - 1) * SEG_LEN; // 192px
const TRIGGER_Y = REST_Y + 38; // 230px pull triggers daylight click
const MAX_PULL_Y = REST_Y + 72; // 264px max stretch before hard stop
const GRAVITY = 1220;
const DAMPING = 0.988;
const ITERATIONS = 10;

function createRope(): RopeNode[] {
  return Array.from({ length: NODE_COUNT }, (_, i) => ({
    x: ANCHOR_X,
    y: i * SEG_LEN,
    px: ANCHOR_X,
    py: i * SEG_LEN,
  }));
}

export function PullChain({ visible, daylight, reducedMotion, onToggle }: PullChainProps) {
  const pathRef = useRef<SVGPathElement>(null);
  const beadRefs = useRef<(SVGCircleElement | null)[]>([]);
  const knobGroupRef = useRef<SVGGElement>(null);
  const onToggleRef = useRef(onToggle);
  const reducedRef = useRef(reducedMotion);

  const nodesRef = useRef<RopeNode[]>(createRope());
  // Dynamic segment length stretches under pull tension and snaps slack on release
  const segLenRef = useRef(SEG_LEN);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startY: number;
    targetX: number;
    targetY: number;
    moved: boolean;
    fired: boolean;
  }>({
    active: false,
    pointerId: -1,
    startY: 0,
    targetX: ANCHOR_X,
    targetY: REST_Y,
    moved: false,
    fired: false,
  });
  const rafRef = useRef(0);
  const lastTsRef = useRef(0);
  const startLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    onToggleRef.current = onToggle;
    reducedRef.current = reducedMotion;
  }, [onToggle, reducedMotion]);

  useEffect(() => {
    const paint = () => {
      const nodes = nodesRef.current;
      // Smooth quadratic midpoint spline through all 14 Verlet rope nodes so S-curves stay silky
      let d = `M ${nodes[0].x.toFixed(1)} ${nodes[0].y.toFixed(1)}`;
      for (let i = 1; i < NODE_COUNT - 1; i++) {
        const mx = (nodes[i].x + nodes[i + 1].x) * 0.5;
        const my = (nodes[i].y + nodes[i + 1].y) * 0.5;
        d += ` Q ${nodes[i].x.toFixed(1)} ${nodes[i].y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
      }
      const last = nodes[NODE_COUNT - 1];
      const prev = nodes[NODE_COUNT - 2];
      d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
      pathRef.current?.setAttribute('d', d);

      for (let i = 1; i < NODE_COUNT - 1; i++) {
        const bead = beadRefs.current[i - 1];
        if (!bead) continue;
        bead.setAttribute('cx', nodes[i].x.toFixed(1));
        bead.setAttribute('cy', nodes[i].y.toFixed(1));
      }

      // Align the teardrop handle tangentially with the end of the loose cord
      const angle = Math.atan2(last.x - prev.x, Math.max(1, last.y - prev.y)) * (-180 / Math.PI);
      knobGroupRef.current?.setAttribute(
        'transform',
        `translate(${last.x.toFixed(1)}, ${last.y.toFixed(1)}) rotate(${angle.toFixed(1)})`
      );
    };

    const tick = (now: number) => {
      const dt = Math.min(0.02, Math.max(0.004, (now - lastTsRef.current) / 1000));
      lastTsRef.current = now;
      const nodes = nodesRef.current;

      if (reducedRef.current) {
        for (let i = 0; i < NODE_COUNT; i++) {
          nodes[i].x = ANCHOR_X;
          nodes[i].y = i * SEG_LEN;
          nodes[i].px = ANCHOR_X;
          nodes[i].py = i * SEG_LEN;
        }
        segLenRef.current = SEG_LEN;
        paint();
        rafRef.current = 0;
        return;
      }

      // Relax stretched cord length smoothly back to resting length (snappy without teleporting)
      if (!dragRef.current.active) {
        segLenRef.current += (SEG_LEN - segLenRef.current) * 0.22;
      }

      // 1) Verlet integration with gravity, loose air damping, and safe speed ceiling
      const gravStep = GRAVITY * dt * dt;
      const maxSpeed = 9.0;
      for (let i = 1; i < NODE_COUNT; i++) {
        const n = nodes[i];
        const vx = Math.max(-maxSpeed, Math.min(maxSpeed, (n.x - n.px) * DAMPING));
        const vy = Math.max(-maxSpeed, Math.min(maxSpeed, (n.y - n.py) * DAMPING));
        n.px = n.x;
        n.py = n.y;
        n.x += vx;
        n.y += vy + gravStep;
      }

      // 2) Pin top ceiling anchor; pin dragged handle while pulling
      nodes[0].x = ANCHOR_X;
      nodes[0].y = 0;
      const last = nodes[NODE_COUNT - 1];
      if (dragRef.current.active) {
        last.x = dragRef.current.targetX;
        last.y = dragRef.current.targetY;
      }

      // 3) Distance constraints (inextensible pull, free to fold slack & wave when pushed up!)
      const seg = segLenRef.current;
      for (let iter = 0; iter < ITERATIONS; iter++) {
        nodes[0].x = ANCHOR_X;
        nodes[0].y = 0;
        if (dragRef.current.active) {
          last.x = dragRef.current.targetX;
          last.y = dragRef.current.targetY;
        }
        for (let i = 0; i < NODE_COUNT - 1; i++) {
          const a = nodes[i];
          const b = nodes[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.0001;
          // Only pull taut when stretched beyond seg — allows real slack buckling when compressed upward!
          if (dist <= seg && !dragRef.current.active) continue;
          const diff = (dist - seg) / dist;
          if (i === 0) {
            b.x -= dx * diff;
            b.y -= dy * diff;
          } else if (i + 1 === NODE_COUNT - 1 && dragRef.current.active) {
            a.x += dx * diff;
            a.y += dy * diff;
          } else {
            a.x += dx * diff * 0.5;
            a.y += dy * diff * 0.5;
            b.x -= dx * diff * 0.5;
            b.y -= dy * diff * 0.5;
          }
        }
      }

      // Keep slack cord cleanly below the ceiling edge (without pushing node 1 below its link length)
      for (let i = 2; i < NODE_COUNT; i++) {
        if (nodes[i].y < 16) nodes[i].y = 16;
      }

      paint();

      // Auto-sleep once settled at rest
      if (!dragRef.current.active) {
        let maxMotion = 0;
        for (let i = 1; i < NODE_COUNT; i++) {
          const n = nodes[i];
          const m = Math.hypot(n.x - n.px, n.y - n.py);
          if (m > maxMotion) maxMotion = m;
        }
        const tipDrift = Math.hypot(last.x - ANCHOR_X, last.y - REST_Y);
        if (maxMotion < 0.035 && tipDrift < 0.45 && Math.abs(segLenRef.current - SEG_LEN) < 0.08) {
          rafRef.current = 0;
          return;
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafRef.current) return;
      lastTsRef.current = performance.now();
      rafRef.current = requestAnimationFrame(tick);
    };
    startLoopRef.current = startLoop;

    paint();
    return () => {
      startLoopRef.current = null;
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, []);

  // Helper: release kick sends the bottom upward & loosens the cord into a realistic whip/S-curve
  const fireReleaseWhip = (pullDepth: number, sideDir: number) => {
    const nodes = nodesRef.current;
    if (reducedRef.current) return;
    const strength = Math.min(1.25, Math.max(0.8, pullDepth / 44));
    for (let i = 2; i < NODE_COUNT; i++) {
      const f = i / (NODE_COUNT - 1);
      // Balanced halfway recoil with a loose, visible S-curve whip
      const upKick = (1.1 + f * 2.8) * strength;
      const sideWave = Math.sin(f * Math.PI * 1.15) * 4.2 * sideDir * strength;
      nodes[i].py = nodes[i].y + upKick;
      nodes[i].px = nodes[i].x - sideWave * 0.65;
    }
    nodes[NODE_COUNT - 1].px = nodes[NODE_COUNT - 1].x - 4.6 * sideDir * strength;
    nodes[NODE_COUNT - 1].py = nodes[NODE_COUNT - 1].y + 4.4 * strength;
    startLoopRef.current?.();
  };

  // Gentle drop sway when entering Projects
  useEffect(() => {
    if (!visible || reducedMotion) return;
    const nodes = nodesRef.current;
    for (let i = 1; i < NODE_COUNT; i++) {
      const f = i / (NODE_COUNT - 1);
      nodes[i].px = nodes[i].x - Math.sin(f * Math.PI * 0.9) * 3.8;
      nodes[i].py = nodes[i].y - f * 1.5;
    }
    startLoopRef.current?.();
  }, [visible, reducedMotion]);

  const handlePointerDown = (e: ReactPointerEvent<SVGGElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.stopPropagation();
    const last = nodesRef.current[NODE_COUNT - 1];
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startY: e.clientY,
      targetX: last.x,
      targetY: last.y,
      moved: false,
      fired: false,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
    startLoopRef.current?.();
  };

  const handlePointerMove = (e: ReactPointerEvent<SVGGElement>) => {
    if (!dragRef.current.active || e.pointerId !== dragRef.current.pointerId) return;
    const svg = e.currentTarget.ownerSVGElement;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dy) > 4) dragRef.current.moved = true;

    const clampedX = Math.max(12, Math.min(92, e.clientX - rect.left));
    const clampedY = Math.max(REST_Y - 26, Math.min(MAX_PULL_Y, REST_Y + Math.max(-24, dy)));
    dragRef.current.targetX = clampedX;
    dragRef.current.targetY = clampedY;

    // Stretch cord slightly taut as user pulls past resting length
    const totalDist = Math.hypot(clampedX - ANCHOR_X, clampedY);
    segLenRef.current = Math.max(SEG_LEN, totalDist / (NODE_COUNT - 1));

    if (!dragRef.current.fired && clampedY >= TRIGGER_Y) {
      dragRef.current.fired = true;
      onToggleRef.current();
    }
  };

  const handlePointerUp = (e: ReactPointerEvent<SVGGElement>) => {
    if (!dragRef.current.active || e.pointerId !== dragRef.current.pointerId) return;
    const wasMoved = dragRef.current.moved;
    const wasFired = dragRef.current.fired;
    const pullDepth = Math.max(0, nodesRef.current[NODE_COUNT - 1].y - REST_Y);
    const sideDir = nodesRef.current[NODE_COUNT - 1].x >= ANCHOR_X ? 1 : -1;
    dragRef.current.active = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);

    // Simple click without dragging runs a quick pull-down + loose upward recoil whip
    if (!wasMoved && !wasFired) {
      onToggleRef.current();
      if (!reducedRef.current) {
        const nodes = nodesRef.current;
        segLenRef.current = (REST_Y + 46) / (NODE_COUNT - 1);
        for (let i = 1; i < NODE_COUNT; i++) {
          nodes[i].y = i * segLenRef.current;
          nodes[i].py = nodes[i].y;
        }
        fireReleaseWhip(48, 1);
      }
    } else if (pullDepth > 6 || wasFired) {
      fireReleaseWhip(Math.max(30, pullDepth), sideDir);
    }
    startLoopRef.current?.();
  };

  const handleKeyToggle = () => {
    onToggleRef.current();
    if (!reducedRef.current) {
      const nodes = nodesRef.current;
      segLenRef.current = (REST_Y + 46) / (NODE_COUNT - 1);
      for (let i = 1; i < NODE_COUNT; i++) {
        nodes[i].y = i * segLenRef.current;
        nodes[i].py = nodes[i].y;
      }
      fireReleaseWhip(48, 1);
    }
  };

  return (
    <div
      className={`dot-chain ${visible ? 'dot-chain--visible' : ''} ${daylight ? 'dot-chain--daylight' : ''}`}
      aria-hidden={!visible}
    >
      <svg
        className="dot-chain__svg"
        width="104"
        height="312"
        viewBox="0 0 104 312"
        aria-hidden="false"
      >
        <path
          ref={pathRef}
          className="dot-chain__cord"
          d={`M ${ANCHOR_X} 0 L ${ANCHOR_X} ${REST_Y}`}
          fill="none"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {Array.from({ length: NODE_COUNT - 2 }, (_, i) => (
          <circle
            key={i}
            ref={(el) => {
              beadRefs.current[i] = el;
            }}
            className="dot-chain__bead"
            cx={ANCHOR_X}
            cy={(i + 1) * SEG_LEN}
            r="2.0"
          />
        ))}
        <g
          ref={knobGroupRef}
          className="dot-chain__knob-group"
          transform={`translate(${ANCHOR_X}, ${REST_Y})`}
          role="switch"
          aria-checked={daylight}
          aria-label={daylight ? 'Pull chain to switch back to night mode' : 'Pull chain to turn on daylight mode'}
          tabIndex={visible ? 0 : -1}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleKeyToggle();
            }
          }}
        >
          <circle cx="0" cy="14" r="26" fill="transparent" />
          <rect className="dot-chain__collar" x="-4" y="-2" width="8" height="4" rx="2" />
          <path
            className="dot-chain__knob"
            d="M -3.5 2 C -8.5 10, -9.5 22, 0 28 C 9.5 22, 8.5 10, 3.5 2 Z"
          />
          <ellipse className="dot-chain__glint" cx="-2.4" cy="12" rx="1.6" ry="5" />
        </g>
      </svg>
    </div>
  );
}
