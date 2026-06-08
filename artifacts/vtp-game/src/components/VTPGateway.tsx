import { useEffect, useRef } from 'react';
import { useGameStore } from '../engine/vtpGameStore';
import { motion } from 'framer-motion';

/* ─── Background field canvas ─────────────────────────────────────────────── */

function FieldBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf: number;
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    window.addEventListener('resize', resize);

    const stars = Array.from({ length: 70 }, () => ({
      x: Math.random(), y: Math.random(),
      r: 0.25 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      spd: 0.003 + Math.random() * 0.005,
    }));

    let t = 0;
    const draw = () => {
      t += 0.010;
      const { width: W, height: H } = canvas;
      ctx.fillStyle = '#04030E';
      ctx.fillRect(0, 0, W, H);

      // Subtle radial atmosphere around center
      const atm = ctx.createRadialGradient(W * .5, H * .48, 0, W * .5, H * .48, Math.max(W, H) * .58);
      atm.addColorStop(0, 'rgba(50,20,120,0.18)');
      atm.addColorStop(0.55, 'rgba(20,8,55,0.10)');
      atm.addColorStop(1, 'transparent');
      ctx.fillStyle = atm; ctx.fillRect(0, 0, W, H);

      const vig = ctx.createRadialGradient(W*.5, H*.5, 0, W*.5, H*.5, Math.max(W,H)*.78);
      vig.addColorStop(0, 'transparent');
      vig.addColorStop(1, 'rgba(2,1,10,0.88)');
      ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);

      stars.forEach(s => {
        const a = 0.04 + Math.sin(t * s.spd * 7 + s.phase) * 0.04;
        ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200,195,235,${a})`; ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
}

/* ─── Swan path helper ────────────────────────────────────────────────────── */

function traceSwan(
  ctx: CanvasRenderingContext2D,
  nRX: number, nRY: number, nW: number,
  fR1x: number, fR1y: number, fR2x: number, fR2y: number,
  hCx: number, hCy: number, hW: number,
  bL1x: number, bL1y: number, bL2x: number, bL2y: number
) {
  ctx.beginPath();
  ctx.moveTo(nRX + nW, nRY);
  ctx.bezierCurveTo(fR1x + nW * 0.4, fR1y, fR2x, fR2y, hCx + hW, hCy + hW * 0.5);
  ctx.lineTo(hCx - hW * 0.7, hCy + hW * 0.3);
  ctx.bezierCurveTo(bL1x, bL1y, bL2x, bL2y, nRX - nW, nRY);
  ctx.closePath();
}

/* ─── Swan drawing ────────────────────────────────────────────────────────── */

function drawSwan(ctx: CanvasRenderingContext2D, cx: number, cy: number, R: number, t: number) {
  const floatY = Math.sin(t * 0.28) * R * 0.013;
  const breathe = Math.sin(t * 0.42);

  ctx.save();
  ctx.translate(0, floatY);

  const bCx = cx + R * 0.02;
  const bCy = cy + R * 0.20;
  const bRx = R * 0.42, bRy = R * 0.26, bRot = -0.10;

  const hCx = cx + R * 0.04;
  const hCy = cy - R * 0.48;
  const hRx = R * 0.098, hRy = R * 0.074, hRot = -0.15;

  const nRX = bCx - bRx * 0.38, nRY = bCy - bRy * 0.70;
  const nW = R * 0.082, hW = R * 0.046;

  const fR1x = nRX + R * 0.20, fR1y = nRY - R * 0.22;
  const fR2x = hCx + R * 0.20, fR2y = hCy + R * 0.26;
  const bL1x = hCx - R * 0.05, bL1y = hCy + R * 0.22;
  const bL2x = nRX - R * 0.06, bL2y = nRY - R * 0.16;

  // Clip to sphere
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, R * 1.01, 0, Math.PI * 2); ctx.clip();

  // Pass A: broad outer violet aura
  ctx.save();
  ctx.shadowBlur = R * 0.65;
  ctx.shadowColor = `rgba(115,55,225,${0.70 + breathe * 0.15})`;
  ctx.fillStyle = 'rgba(70,25,160,0.01)';
  ctx.beginPath(); ctx.ellipse(bCx, bCy, bRx, bRy, bRot, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(hCx, hCy, hRx * 1.4, hRy * 1.4, hRot, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Pass B: tight glow
  ctx.save();
  ctx.shadowBlur = R * 0.28;
  ctx.shadowColor = `rgba(155,90,250,${0.82 + breathe * 0.12})`;
  ctx.fillStyle = 'rgba(50,15,120,0.88)';
  ctx.beginPath(); ctx.ellipse(bCx, bCy, bRx, bRy, bRot, 0, Math.PI * 2); ctx.fill();
  traceSwan(ctx, nRX, nRY, nW, fR1x, fR1y, fR2x, fR2y, hCx, hCy, hW, bL1x, bL1y, bL2x, bL2y); ctx.fill();
  ctx.beginPath(); ctx.ellipse(hCx, hCy, hRx, hRy, hRot, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Pass C: dark silhouette
  const dark = 'rgba(5,2,16,0.96)';
  ctx.beginPath(); ctx.ellipse(bCx, bCy, bRx, bRy, bRot, 0, Math.PI * 2);
  ctx.fillStyle = dark; ctx.fill();

  // Volume gradient on body
  ctx.beginPath(); ctx.ellipse(bCx, bCy, bRx, bRy, bRot, 0, Math.PI * 2);
  const bVol = ctx.createRadialGradient(bCx - bRx * 0.2, bCy - bRy * 0.3, 0, bCx, bCy, bRx);
  bVol.addColorStop(0, `rgba(100,55,200,${0.14 + breathe * 0.04})`);
  bVol.addColorStop(0.4, 'rgba(60,25,140,0.07)');
  bVol.addColorStop(1, 'transparent');
  ctx.fillStyle = bVol; ctx.fill();

  // Wing feather arcs
  for (let i = 0; i < 9; i++) {
    const p = i / 8;
    const fX = bCx - bRx * 0.30 + bRx * 0.60 * p;
    const fY = bCy - bRy * 0.52 + bRy * 0.22 * p;
    ctx.beginPath();
    ctx.ellipse(fX, fY, bRx * (0.22 + p * 0.72), bRy * (0.26 + p * 0.32), bRot - 0.04, Math.PI * 0.05, Math.PI * 0.90);
    ctx.strokeStyle = `rgba(90,48,175,${0.12 + p * 0.12 + breathe * 0.018})`;
    ctx.lineWidth = R * 0.022; ctx.stroke();
  }

  // Neck
  traceSwan(ctx, nRX, nRY, nW, fR1x, fR1y, fR2x, fR2y, hCx, hCy, hW, bL1x, bL1y, bL2x, bL2y);
  ctx.fillStyle = dark; ctx.fill();

  // Neck sheen
  traceSwan(ctx, nRX, nRY, nW, fR1x, fR1y, fR2x, fR2y, hCx, hCy, hW, bL1x, bL1y, bL2x, bL2y);
  const ns = ctx.createLinearGradient(nRX + nW, nRY, hCx, hCy);
  ns.addColorStop(0, 'transparent');
  ns.addColorStop(0.35, `rgba(160,95,255,${0.12 + breathe * 0.04})`);
  ns.addColorStop(1, 'transparent');
  ctx.fillStyle = ns; ctx.fill();

  // Head
  ctx.beginPath(); ctx.ellipse(hCx, hCy, hRx, hRy, hRot, 0, Math.PI * 2);
  ctx.fillStyle = dark; ctx.fill();

  ctx.beginPath(); ctx.ellipse(hCx - hRx * 0.28, hCy - hRy * 0.28, hRx * 0.38, hRy * 0.30, -0.55, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(155,100,248,${0.09 + breathe * 0.035})`; ctx.fill();

  ctx.beginPath(); ctx.arc(hCx + R * 0.032, hCy - R * 0.004, R * 0.014, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(238,220,255,${0.65 + breathe * 0.08})`; ctx.fill();
  ctx.beginPath(); ctx.arc(hCx + R * 0.030, hCy - R * 0.003, R * 0.007, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(2,1,10,0.95)'; ctx.fill();

  const bkX = hCx + hRx * 0.90, bkY = hCy + R * 0.010;
  ctx.beginPath();
  ctx.moveTo(bkX, bkY);
  ctx.lineTo(bkX + R * 0.075, bkY + R * 0.004);
  ctx.lineTo(bkX + R * 0.068, bkY + R * 0.026);
  ctx.lineTo(bkX - R * 0.003, bkY + R * 0.019);
  ctx.closePath();
  ctx.fillStyle = 'rgba(184,154,60,0.58)'; ctx.fill();

  // Pass D: bright rim-light
  ctx.save();
  const rimA = 0.32 + breathe * 0.08;
  ctx.shadowBlur = R * 0.12;
  ctx.shadowColor = `rgba(170,115,255,${rimA})`;
  ctx.strokeStyle = `rgba(165,108,252,${rimA})`;
  ctx.lineWidth = R * 0.014;
  ctx.beginPath(); ctx.ellipse(bCx, bCy, bRx, bRy, bRot, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = R * 0.010;
  ctx.beginPath();
  ctx.moveTo(nRX + nW, nRY);
  ctx.bezierCurveTo(fR1x + nW * 0.4, fR1y, fR2x, fR2y, hCx + hW, hCy + hW * 0.5);
  ctx.stroke();
  ctx.lineWidth = R * 0.012;
  ctx.beginPath(); ctx.ellipse(hCx, hCy, hRx, hRy, hRot, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();

  ctx.restore(); // clip
  ctx.restore(); // float
}

/* ─── Mandala rings ───────────────────────────────────────────────────────── */

function drawRings(ctx: CanvasRenderingContext2D, cx: number, cy: number, R: number, t: number) {
  const breathe = Math.sin(t * 0.42);
  const N = 6;

  // Inner geometric web
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(t * 0.010);
  for (let i = 0; i < N; i++) {
    const a1 = (i / N) * Math.PI * 2;
    for (let j = i + 2; j <= N - 1; j++) {
      const a2 = (j / N) * Math.PI * 2;
      const wr = R * 0.68;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a1) * wr, Math.sin(a1) * wr);
      ctx.lineTo(Math.cos(a2) * wr, Math.sin(a2) * wr);
      ctx.strokeStyle = 'rgba(120,80,210,0.07)'; ctx.lineWidth = 0.55; ctx.stroke();
    }
  }
  ctx.restore();

  [
    { r: 0.58, col: `rgba(109,60,240,${0.20 + breathe * 0.055})`, lw: 0.85 },
    { r: 0.73, col: `rgba(139,92,246,${0.16 + breathe * 0.045})`, lw: 0.80 },
    { r: 0.91, col: `rgba(183,148,246,${0.22 + breathe * 0.058})`, lw: 1.05 },
    { r: 1.02, col: `rgba(139,92,246,${0.08 + breathe * 0.025})`, lw: 0.50 },
  ].forEach(({ r, col, lw }) => {
    ctx.beginPath(); ctx.arc(cx, cy, R * r, 0, Math.PI * 2);
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke();
  });

  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(-t * 0.024);
  ctx.setLineDash([7, 13]);
  ctx.beginPath(); ctx.arc(0, 0, R * 0.80, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(184,154,60,${0.10 + breathe * 0.03})`; ctx.lineWidth = 0.55; ctx.stroke();
  ctx.setLineDash([]); ctx.restore();

  const nodeColors = [
    { rgb: '139,92,246', glow: '109,60,240' },
    { rgb: '34,199,232', glow: '20,160,190' },
    { rgb: '184,154,60', glow: '145,115,35' },
    { rgb: '183,148,246',glow: '139,92,246' },
    { rgb: '34,199,232', glow: '20,160,190' },
    { rgb: '109,60,240', glow: '80,35,190'  },
  ];

  for (let i = 0; i < N; i++) {
    const angle = (i / N) * Math.PI * 2 + t * 0.016;
    const nx = cx + Math.cos(angle) * R * 0.91;
    const ny = cy + Math.sin(angle) * R * 0.91;
    const col = nodeColors[i];
    const pulse = 0.50 + Math.sin(t * 1.8 + i * 1.05) * 0.16;
    const ng = ctx.createRadialGradient(nx, ny, 0, nx, ny, R * 0.082);
    ng.addColorStop(0, `rgba(${col.rgb},${pulse * 0.62})`);
    ng.addColorStop(0.45, `rgba(${col.glow},${pulse * 0.22})`);
    ng.addColorStop(1, 'transparent');
    ctx.fillStyle = ng; ctx.beginPath(); ctx.arc(nx, ny, R * 0.082, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(nx, ny, R * 0.040, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${col.rgb},${pulse * 0.60})`; ctx.lineWidth = 0.85; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(nx, ny);
    ctx.lineTo(cx + Math.cos(angle) * R * 0.58, cy + Math.sin(angle) * R * 0.58);
    ctx.strokeStyle = `rgba(${col.rgb},${0.06 + breathe * 0.018})`; ctx.lineWidth = 0.45; ctx.stroke();
  }

  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2;
    const ringR = [R * 0.58, R * 0.73, R * 0.91][i % 3];
    const sx = cx + Math.cos(angle) * ringR, sy = cy + Math.sin(angle) * ringR;
    const sp = Math.sin(t * 2.4 + i * 0.82);
    if (sp > 0.55) {
      const sa = (sp - 0.55) * 2.2;
      ctx.beginPath(); ctx.arc(sx, sy, R * 0.006 + sa * R * 0.007, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(215,200,255,${sa * 0.85})`; ctx.fill();
    }
  }
}

/* ─── Black Swan Centerpiece ──────────────────────────────────────────────── */

function BlackSwanCore() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf: number;
    let t = 0;

    const particles = Array.from({ length: 26 }, () => ({
      angle: Math.random() * Math.PI * 2,
      dist: 0.28 + Math.random() * 0.50,
      speed: (0.001 + Math.random() * 0.003) * (Math.random() > .5 ? 1 : -1),
      r: 0.55 + Math.random() * 0.95,
      phase: Math.random() * Math.PI * 2,
      cyan: Math.random() > 0.65,
    }));

    const draw = () => {
      t += 0.011;
      const S = canvas.width;
      const cx = S / 2, cy = S / 2;
      const R = S * 0.44;
      const breathe = Math.sin(t * 0.42);

      ctx.clearRect(0, 0, S, S);

      const atmo = ctx.createRadialGradient(cx, cy, R * 0.50, cx, cy, R * 1.52);
      atmo.addColorStop(0, `rgba(109,60,240,${0.10 + breathe * 0.03})`);
      atmo.addColorStop(0.6, `rgba(80,40,180,${0.04})`);
      atmo.addColorStop(1, 'transparent');
      ctx.fillStyle = atmo; ctx.beginPath(); ctx.arc(cx, cy, R * 1.52, 0, Math.PI * 2); ctx.fill();

      const void_ = ctx.createRadialGradient(cx, cy - R * 0.08, 0, cx, cy, R * 0.90);
      void_.addColorStop(0, 'rgba(15,5,42,0.88)');
      void_.addColorStop(0.55, 'rgba(9,3,28,0.74)');
      void_.addColorStop(1, 'transparent');
      ctx.fillStyle = void_; ctx.beginPath(); ctx.arc(cx, cy, R * 0.90, 0, Math.PI * 2); ctx.fill();

      drawRings(ctx, cx, cy, R, t);

      const shCy = cy + R * 0.06;
      const shG = ctx.createRadialGradient(cx, shCy, 0, cx, shCy, R * 0.58);
      shG.addColorStop(0, `rgba(130,72,232,${0.18 + breathe * 0.06})`);
      shG.addColorStop(0.5, `rgba(100,48,210,${0.07})`);
      shG.addColorStop(1, 'transparent');
      ctx.fillStyle = shG; ctx.beginPath(); ctx.arc(cx, shCy, R * 0.58, 0, Math.PI * 2); ctx.fill();

      drawSwan(ctx, cx, cy, R, t);

      particles.forEach(p => {
        p.angle += p.speed;
        const d = p.dist * R;
        const px = cx + Math.cos(p.angle) * d;
        const py = cy + Math.sin(p.angle) * d * 0.78;
        if (Math.hypot(px - cx, py - cy) < R * 0.88) {
          const a = (0.14 + Math.sin(p.angle * 2 + t + p.phase) * 0.10) * 0.50;
          ctx.beginPath(); ctx.arc(px, py, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.cyan ? '34,199,232' : '183,148,246'},${a})`; ctx.fill();
        }
      });

      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={480}
      height={480}
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
}

/* ─── Entrance Gate ───────────────────────────────────────────────────────── */

interface GateProps {
  symbol: string;
  label: string;
  sub: string;
  accentHex: string;
  accentRgb: string;
  onClick: () => void;
  delay: number;
}

function EntranceGate({ symbol, label, sub, accentHex, accentRgb, onClick, delay }: GateProps) {
  return (
    <motion.button
      onClick={onClick}
      className="relative group flex flex-col items-center gap-2 px-6 py-4"
      style={{
        border: `1px solid rgba(${accentRgb},0.55)`,
        background: `rgba(${accentRgb},0.07)`,
        minWidth: '162px',
        borderRadius: '2px',
        boxShadow: `0 0 16px rgba(${accentRgb},0.08), inset 0 0 14px rgba(${accentRgb},0.04)`,
        transition: 'border-color 0.4s, background 0.4s, box-shadow 0.4s',
        cursor: 'pointer',
      }}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
      onMouseEnter={e => {
        const el = e.currentTarget;
        el.style.borderColor = `rgba(${accentRgb},0.80)`;
        el.style.background = `rgba(${accentRgb},0.13)`;
        el.style.boxShadow = `0 0 32px rgba(${accentRgb},0.16), inset 0 0 20px rgba(${accentRgb},0.07)`;
      }}
      onMouseLeave={e => {
        const el = e.currentTarget;
        el.style.borderColor = `rgba(${accentRgb},0.55)`;
        el.style.background = `rgba(${accentRgb},0.07)`;
        el.style.boxShadow = `0 0 16px rgba(${accentRgb},0.08), inset 0 0 14px rgba(${accentRgb},0.04)`;
      }}
    >
      {/* Top accent bar */}
      <div
        className="absolute top-0 left-6 right-6 h-[1px]"
        style={{ background: `linear-gradient(to right, transparent, rgba(${accentRgb},0.70), transparent)` }}
      />

      {/* Symbol */}
      <div
        style={{
          color: accentHex,
          textShadow: `0 0 14px rgba(${accentRgb},0.70)`,
          fontFamily: 'var(--font-ui)',
          fontSize: '14px',
          lineHeight: 1,
        }}
      >
        {symbol}
      </div>

      {/* Label */}
      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '9px',
          fontWeight: 700,
          letterSpacing: '0.20em',
          color: '#EDEAF5',
        }}
      >
        {label.toUpperCase()}
      </div>

      {/* Sub */}
      <div
        style={{
          fontFamily: 'var(--font-ui)',
          fontSize: '8px',
          letterSpacing: '0.08em',
          color: '#555B68',
        }}
      >
        {sub}
      </div>
    </motion.button>
  );
}

/* ─── Gateway — symmetrical, swan-centered ─────────────────────────────────── */

export function VTPGateway() {
  const { setView } = useGameStore();

  return (
    <div className="relative w-full h-full overflow-hidden" style={{ background: '#04030E' }}>
      <FieldBackground />

      {/*
        Simple flex-col, items centered.
        Mandala size is calculated from 100vh minus fixed budget for title + gates + paddings.
        This avoids any flex/grid min-height ambiguity with canvas intrinsic size.
      */}
      <div
        className="absolute inset-0 z-10 flex flex-col items-center"
        style={{ padding: '14px 24px 12px', justifyContent: 'space-between' }}
      >

        {/* ── Branding ── */}
        <motion.div
          className="flex flex-col items-center text-center flex-shrink-0"
          style={{ marginBottom: '10px' }}
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
        >
          <div style={{ fontFamily: 'var(--font-ui)', fontSize: '7.5px', fontWeight: 700, letterSpacing: '0.55em', color: '#B89A3C', opacity: 0.55, marginBottom: '6px' }}>
            BLACK SWAN TRAPPER
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.05rem, 2.2vw, 1.90rem)', fontWeight: 800, letterSpacing: '0.055em', lineHeight: 1.10, color: '#F3F2EF', marginBottom: '5px' }}>
            VOLATILITY&nbsp;
            <span style={{ color: '#8B5CF6', textShadow: '0 0 32px rgba(139,92,246,0.28)' }}>
              TRANSMISSION
            </span>
            &nbsp;PROTOCOL
          </h1>
          <p style={{ fontFamily: 'var(--font-ui)', fontSize: '8.5px', letterSpacing: '0.12em', color: '#666B7A' }}>
            Master the Greeks · Balance the Quadrants · Transmit Equilibrium
          </p>
        </motion.div>

        {/* ── Swan Mandala ──
            Side = min(45vw, 100vh - 230px, 480px)
            230px = ~90px title + ~110px gates + ~30px padding slack
        */}
        <motion.div
          className="flex-shrink-0"
          style={{
            width:  'min(45vw, calc(100vh - 230px), 480px)',
            height: 'min(45vw, calc(100vh - 230px), 480px)',
          }}
          initial={{ opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 2.2, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
        >
          <BlackSwanCore />
        </motion.div>

        {/* ── Entrance Gates ── */}
        <div className="flex flex-col items-center flex-shrink-0" style={{ gap: '8px', marginTop: '10px' }}>
          <div style={{ fontFamily: 'var(--font-ui)', fontSize: '7.5px', letterSpacing: '0.38em', color: '#666B7A', opacity: 0.45 }}>
            — SELECT ENTRY POINT —
          </div>
          <div className="flex items-stretch justify-center" style={{ gap: '10px', flexWrap: 'wrap' }}>
            <EntranceGate
              symbol="◈" label="Control Center" sub="Greeks · Quadrants"
              accentHex="#8B5CF6" accentRgb="139,92,246"
              onClick={() => setView('control-center')} delay={0.10}
            />
            <EntranceGate
              symbol="◯" label="Still Water Basin" sub="Training Realm"
              accentHex="#22C7E8" accentRgb="34,199,232"
              onClick={() => setView('still-water-basin')} delay={0.18}
            />
            <EntranceGate
              symbol="⟳" label="Protocol States" sub="Elemental Terrain"
              accentHex="#B89A3C" accentRgb="184,154,60"
              onClick={() => setView('protocol-states')} delay={0.26}
            />
          </div>
          <div style={{ fontFamily: 'var(--font-ui)', fontSize: '7px', letterSpacing: '0.40em', color: '#666B7A', opacity: 0.22 }}>
            VTP v0.9.7 BETA
          </div>
        </div>

      </div>
    </div>
  );
}
