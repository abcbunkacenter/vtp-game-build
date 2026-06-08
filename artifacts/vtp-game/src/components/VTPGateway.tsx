import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../engine/vtpGameStore';
import { motion, AnimatePresence } from 'framer-motion';

// ─── Quantum Field Canvas ──────────────────────────────────────────────────

function QuantumFieldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // ── Stars (static, seeded) ──────────────────────────────────────
    const STAR_COUNT = 200;
    const starSeeds = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.3 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      speed: 0.005 + Math.random() * 0.015,
    }));

    // ── Depth particles ─────────────────────────────────────────────
    const PART_COUNT = 140;
    const particles = Array.from({ length: PART_COUNT }, () => {
      const angle = Math.random() * Math.PI * 2;
      const dist = 0.05 + Math.random() * 0.42;
      return {
        angle,
        dist,
        baseR: 0.6 + Math.random() * 1.8,
        speed: (0.0003 + Math.random() * 0.0008) * (Math.random() < 0.5 ? 1 : -1),
        phase: Math.random() * Math.PI * 2,
        lifeSpeed: 0.003 + Math.random() * 0.006,
        life: Math.random(),
        depth: Math.random(), // 0 = far, 1 = close
      };
    });

    // ── Field-line nodes + connections ──────────────────────────────
    const NODE_COUNT = 28;
    const nodes = Array.from({ length: NODE_COUNT }, () => {
      const angle = Math.random() * Math.PI * 2;
      const dist = 0.1 + Math.random() * 0.38;
      return {
        angle,
        dist,
        speed: (0.0002 + Math.random() * 0.0005) * (Math.random() < 0.5 ? 1 : -1),
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: 0.01 + Math.random() * 0.02,
        r: 1 + Math.random() * 2,
      };
    });

    // ── Ripple waves ────────────────────────────────────────────────
    const RIPPLE_COUNT = 5;
    const ripples = Array.from({ length: RIPPLE_COUNT }, (_, i) => ({
      radius: (i / RIPPLE_COUNT) * 0.4,
      speed: 0.0008 + i * 0.0002,
      phase: (i / RIPPLE_COUNT) * Math.PI * 2,
      maxR: 0.44,
    }));

    // ── Field lines (curved magnetic-field style) ────────────────────
    const FIELD_LINE_COUNT = 18;
    const fieldLines = Array.from({ length: FIELD_LINE_COUNT }, (_, i) => ({
      startAngle: (i / FIELD_LINE_COUNT) * Math.PI * 2,
      speed: 0.0004 + Math.random() * 0.0003,
      phase: Math.random() * Math.PI * 2,
      curvature: 0.3 + Math.random() * 0.5,
    }));

    let t = 0;

    const COLOR_CORE = '#9b59ff';
    const COLOR_MID  = '#6b21ff';
    const COLOR_EDGE = '#2d0a8f';

    const draw = () => {
      t += 1;
      const W = canvas.width;
      const H = canvas.height;
      const cx = W * 0.5;
      const cy = H * 0.48;
      const minDim = Math.min(W, H);

      // ── Clear with slight trail ────────────────────────────────────
      ctx.fillStyle = 'rgba(3,2,10,0.22)';
      ctx.fillRect(0, 0, W, H);

      // ── Stars ─────────────────────────────────────────────────────
      starSeeds.forEach((s) => {
        const alpha = 0.15 + Math.sin(t * s.speed + s.phase) * 0.12;
        ctx.beginPath();
        ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200,195,255,${alpha})`;
        ctx.fill();
      });

      // ── Deep volumetric background glow ───────────────────────────
      const bgGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, minDim * 0.75);
      const breath = 0.5 + Math.sin(t * 0.018) * 0.5; // 0..1 breathing
      bgGlow.addColorStop(0,   `rgba(60,10,130,${0.18 + breath * 0.07})`);
      bgGlow.addColorStop(0.3, `rgba(30,5,80,${0.1 + breath * 0.04})`);
      bgGlow.addColorStop(0.6, `rgba(10,2,30,0.06)`);
      bgGlow.addColorStop(1,   'transparent');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, W, H);

      // ── Field lines ────────────────────────────────────────────────
      fieldLines.forEach((fl) => {
        fl.phase += fl.speed;
        const startAngle = fl.startAngle + fl.phase;
        const innerR = minDim * 0.055;
        const outerR = minDim * (0.28 + Math.sin(fl.phase * 1.7) * 0.06);

        const sx = cx + Math.cos(startAngle) * innerR;
        const sy = cy + Math.sin(startAngle) * innerR;
        const ex = cx + Math.cos(startAngle + Math.PI * 0.1) * outerR;
        const ey = cy + Math.sin(startAngle + Math.PI * 0.1) * outerR;

        const curveMidX = cx + Math.cos(startAngle + 0.4) * outerR * fl.curvature;
        const curveMidY = cy + Math.sin(startAngle + 0.4) * outerR * fl.curvature;

        const fieldAlpha = 0.08 + Math.sin(fl.phase * 3 + t * 0.02) * 0.05;

        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(curveMidX, curveMidY, ex, ey);
        ctx.strokeStyle = `rgba(140,80,255,${fieldAlpha})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      });

      // ── Ripple / interference waves ────────────────────────────────
      ripples.forEach((rpl) => {
        rpl.radius += rpl.speed;
        if (rpl.radius > rpl.maxR) rpl.radius = 0.01;

        const rr = rpl.radius * minDim;
        const waveAlpha = (1 - rpl.radius / rpl.maxR) * 0.25;
        const waveWidth  = 1 + (1 - rpl.radius / rpl.maxR) * 1.5;

        ctx.beginPath();
        ctx.arc(cx, cy, rr, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(155,89,255,${waveAlpha})`;
        ctx.lineWidth = waveWidth;
        ctx.stroke();

        // secondary interference ripple (offset)
        if (rpl.radius > 0.05) {
          ctx.beginPath();
          ctx.arc(cx, cy, rr * 0.82, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(100,40,200,${waveAlpha * 0.4})`;
          ctx.lineWidth = waveWidth * 0.5;
          ctx.stroke();
        }
      });

      // ── Orbit rings (ticked) ───────────────────────────────────────
      const RING_DEFS = [
        { rRel: 0.16, speed:  0.0012, alpha: 0.55, ticks: 24 },
        { rRel: 0.24, speed: -0.0008, alpha: 0.38, ticks: 36 },
        { rRel: 0.34, speed:  0.0005, alpha: 0.25, ticks: 48 },
        { rRel: 0.44, speed: -0.0003, alpha: 0.14, ticks: 60 },
      ];
      const ringAngles = RING_DEFS.map((_, i) => ({ a: i * 0.9 }));

      RING_DEFS.forEach((ring, i) => {
        ringAngles[i].a += ring.speed;
        const R = ring.rRel * minDim;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ringAngles[i].a);

        ctx.beginPath();
        ctx.arc(0, 0, R, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(155,89,255,${ring.alpha})`;
        ctx.lineWidth = i === 0 ? 1.5 : 1;
        ctx.stroke();

        for (let j = 0; j < ring.ticks; j++) {
          const a = (j / ring.ticks) * Math.PI * 2;
          const major = j % (ring.ticks / 4) === 0;
          const len = major ? 7 : 3;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * (R - len * 0.5), Math.sin(a) * (R - len * 0.5));
          ctx.lineTo(Math.cos(a) * (R + len * 0.5), Math.sin(a) * (R + len * 0.5));
          ctx.strokeStyle = `rgba(200,150,255,${major ? ring.alpha * 0.9 : ring.alpha * 0.4})`;
          ctx.lineWidth = major ? 1.2 : 0.6;
          ctx.stroke();
        }

        ctx.restore();
      });

      // ── Node network ───────────────────────────────────────────────
      const nodePositions = nodes.map((n) => {
        n.angle += n.speed;
        n.phase += n.phaseSpeed;
        const d = n.dist * minDim * (1 + Math.sin(n.phase) * 0.08);
        return {
          x: cx + Math.cos(n.angle) * d,
          y: cy + Math.sin(n.angle) * d,
          r: n.r,
        };
      });

      // connections between nearby nodes
      for (let i = 0; i < nodePositions.length; i++) {
        for (let j = i + 1; j < nodePositions.length; j++) {
          const dx = nodePositions[i].x - nodePositions[j].x;
          const dy = nodePositions[i].y - nodePositions[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < minDim * 0.15) {
            const connAlpha = (1 - dist / (minDim * 0.15)) * 0.18;
            ctx.beginPath();
            ctx.moveTo(nodePositions[i].x, nodePositions[i].y);
            ctx.lineTo(nodePositions[j].x, nodePositions[j].y);
            ctx.strokeStyle = `rgba(160,100,255,${connAlpha})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      // draw nodes
      nodePositions.forEach((np) => {
        ctx.beginPath();
        ctx.arc(np.x, np.y, np.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(180,120,255,0.55)`;
        ctx.fill();
      });

      // ── Depth particles ────────────────────────────────────────────
      particles.forEach((p) => {
        p.angle += p.speed;
        p.life  += p.lifeSpeed;
        if (p.life > 1) p.life = 0;

        const d = p.dist * minDim;
        const px = cx + Math.cos(p.angle) * d;
        const py = cy + Math.sin(p.angle) * d;
        const alpha = Math.sin(p.life * Math.PI) * (0.3 + p.depth * 0.5);
        const r = p.baseR * (0.5 + p.depth * 0.8);

        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(180,120,255,${alpha})`;
        ctx.fill();
      });

      // ── Core gravity well ──────────────────────────────────────────
      const coreBreath = 1 + Math.sin(t * 0.022) * 0.12;
      const coreR = minDim * 0.052 * coreBreath;

      // outer corona
      const coronaGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 4);
      coronaGrad.addColorStop(0,   `rgba(200,140,255,${0.25 + breath * 0.1})`);
      coronaGrad.addColorStop(0.3, `rgba(140,60,255,${0.14 + breath * 0.06})`);
      coronaGrad.addColorStop(0.7, `rgba(80,20,180,0.05)`);
      coronaGrad.addColorStop(1,   'transparent');
      ctx.fillStyle = coronaGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR * 4, 0, Math.PI * 2);
      ctx.fill();

      // core disc
      const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR);
      coreGrad.addColorStop(0,   `rgba(240,200,255,${0.9 + breath * 0.1})`);
      coreGrad.addColorStop(0.4, `rgba(160,80,255,0.7)`);
      coreGrad.addColorStop(0.8, `rgba(80,20,160,0.4)`);
      coreGrad.addColorStop(1,   'transparent');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
      ctx.fill();

      // void center
      ctx.beginPath();
      ctx.arc(cx, cy, coreR * 0.38, 0, Math.PI * 2);
      ctx.fillStyle = '#030208';
      ctx.fill();

      // ── Mist horizontal band ───────────────────────────────────────
      const mistY = cy * 0.92;
      const mistAlpha = 0.06 + Math.sin(t * 0.01) * 0.02;
      const mistGrad = ctx.createLinearGradient(0, mistY - 60, 0, mistY + 60);
      mistGrad.addColorStop(0, 'transparent');
      mistGrad.addColorStop(0.5, `rgba(80,30,180,${mistAlpha})`);
      mistGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = mistGrad;
      ctx.fillRect(0, mistY - 60, W, 120);

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ background: '#030208' }}
    />
  );
}

// ─── Portal Gate Button ────────────────────────────────────────────────────

interface PortalProps {
  icon: string;
  label: string;
  subtitle: string;
  color: string;
  glowColor: string;
  borderColor: string;
  bgColor: string;
  delay: number;
  onClick: () => void;
}

function PortalGate({ icon, label, subtitle, color, glowColor, borderColor, bgColor, delay, onClick }: PortalProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.button
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative w-full text-left rounded-sm overflow-hidden transition-all duration-300 cursor-pointer"
      style={{
        border: `1px solid ${hovered ? borderColor : borderColor + '88'}`,
        boxShadow: hovered
          ? `0 0 28px ${glowColor}55, inset 0 0 12px ${glowColor}18`
          : `0 0 14px ${glowColor}28`,
        background: hovered ? bgColor : 'rgba(4,3,14,0.82)',
      }}
    >
      {/* Animated top-edge glow line */}
      <div
        className="absolute top-0 left-0 right-0 h-px transition-opacity duration-300"
        style={{
          background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
          opacity: hovered ? 1 : 0.3,
        }}
      />

      {/* Pulse ring */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0.6, scale: 0.95 }}
            animate={{ opacity: 0, scale: 1.08 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, repeat: Infinity }}
            className="absolute inset-0 rounded-sm pointer-events-none"
            style={{ border: `1px solid ${color}`, borderRadius: 2 }}
          />
        )}
      </AnimatePresence>

      <div className="flex items-start gap-4 px-5 py-4">
        {/* Icon circle */}
        <div
          className="flex-shrink-0 w-11 h-11 rounded-full flex items-center justify-center mt-0.5 transition-all duration-300"
          style={{
            border: `1px solid ${hovered ? color + 'cc' : color + '55'}`,
            background: hovered ? color + '22' : color + '0a',
            boxShadow: hovered ? `0 0 16px ${glowColor}66` : 'none',
            color,
            fontSize: '1.25rem',
          }}
        >
          {icon}
        </div>

        {/* Text */}
        <div className="min-w-0">
          <div
            className="text-xs font-black tracking-[0.22em] uppercase transition-colors duration-200"
            style={{ color: hovered ? color : color + 'bb' }}
          >
            {label}
          </div>
          <div
            className="text-[9px] mt-1 leading-relaxed tracking-wider transition-colors duration-200"
            style={{ color: hovered ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.28)' }}
          >
            {subtitle}
          </div>
        </div>

        {/* Arrow chevron */}
        <div
          className="flex-shrink-0 ml-auto self-center text-base transition-all duration-300"
          style={{
            color: hovered ? color : color + '44',
            transform: hovered ? 'translateX(3px)' : 'none',
          }}
        >
          ›
        </div>
      </div>

      {/* Bottom status bar */}
      <div
        className="h-px transition-all duration-300"
        style={{
          background: hovered
            ? `linear-gradient(90deg, transparent, ${color}88, transparent)`
            : `linear-gradient(90deg, transparent, ${color}22, transparent)`,
        }}
      />
    </motion.button>
  );
}

// ─── Main Gateway ──────────────────────────────────────────────────────────

export function VTPGateway() {
  const { setView } = useGameStore();

  const portals = [
    {
      icon: '◈',
      label: 'Enter Control Center',
      subtitle: 'Monitor volatility, Greeks, quadrants, and protocol status.',
      color: '#b48aff',
      glowColor: '#9b59ff',
      borderColor: '#9b59ff',
      bgColor: 'rgba(80,20,160,0.25)',
      delay: 0.1,
      onClick: () => setView('control-center'),
    },
    {
      icon: '◯',
      label: 'Enter Still Water Basin',
      subtitle: 'Enter the first training realm and begin calibration.',
      color: '#38d9f5',
      glowColor: '#00b8d9',
      borderColor: '#00b8d9',
      bgColor: 'rgba(0,100,140,0.2)',
      delay: 0.2,
      onClick: () => setView('still-water-basin'),
    },
    {
      icon: '⟳',
      label: 'View Protocol States',
      subtitle: 'Study the five elemental states and terrain logic.',
      color: '#f5c842',
      glowColor: '#d4a800',
      borderColor: '#c49a00',
      bgColor: 'rgba(100,70,0,0.2)',
      delay: 0.3,
      onClick: () => setView('protocol-states'),
    },
  ];

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Quantum field canvas — full bleed */}
      <QuantumFieldCanvas />

      {/* Radial vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 80% 70% at 50% 48%, transparent 30%, #030208 100%)',
        }}
      />

      {/* Content overlay */}
      {/* Two-column layout: title left, portals right — with field between */}
      <div className="absolute inset-0 z-10 grid grid-cols-2 items-center px-10 gap-8">

        {/* ── Left: Identity + Title ────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
          className="flex flex-col justify-center"
        >
          <div
            className="text-[9px] font-bold tracking-[0.55em] mb-4"
            style={{ color: 'rgba(212,180,80,0.65)' }}
          >
            ✦ &nbsp;BLACK &nbsp;SWAN &nbsp;TRAPPER&nbsp; ✦
          </div>

          <h1
            className="font-black leading-[1.08] tracking-[0.1em]"
            style={{ fontSize: 'clamp(2rem, 4.5vw, 3.2rem)' }}
          >
            <span className="text-white block">VOLATILITY</span>
            <span
              className="block"
              style={{
                color: '#b48aff',
                textShadow: '0 0 40px rgba(155,89,255,0.6), 0 0 80px rgba(155,89,255,0.25)',
              }}
            >
              TRANSMISSION
            </span>
            <span className="text-white block">PROTOCOL</span>
          </h1>

          <div className="mt-4 text-[9px] tracking-[0.3em] text-white/30 leading-relaxed max-w-xs">
            MASTER THE GREEKS &nbsp;·&nbsp; BALANCE THE QUADRANTS<br />
            TRANSMIT EQUILIBRIUM
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 2, delay: 1.8 }}
            className="mt-8 space-y-1"
          >
            <div className="text-[7.5px] tracking-[0.4em] text-white/18">
              GAME FIRST · MOCK FIRST · STILL WATER BASIN FIRST
            </div>
            <div className="text-[7.5px] tracking-[0.4em] text-white/12">
              BEHAVIOR FIRST · PROFIT LATER
            </div>
          </motion.div>
        </motion.div>

        {/* ── Right: Portal Gates ───────────────────────────────────── */}
        <div className="flex flex-col gap-3">
          <div className="text-[8px] tracking-[0.4em] text-white/30 mb-1">
            SELECT YOUR ENTRY POINT
          </div>
          {portals.map((p) => (
            <PortalGate key={p.label} {...p} />
          ))}
        </div>
      </div>
    </div>
  );
}
