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

    const stars = Array.from({ length: 48 }, () => ({
      x: Math.random(), y: Math.random(),
      r: 0.3 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
      spd: 0.004 + Math.random() * 0.005,
    }));

    const waves = Array.from({ length: 5 }, (_, i) => ({
      y: 0.2 + i * 0.14, phase: i * 1.1,
      freq: 0.9 + Math.random() * 0.6, amp: 0.005 + Math.random() * 0.007,
    }));

    let t = 0;
    const draw = () => {
      t += 0.011;
      const { width: W, height: H } = canvas;
      ctx.fillStyle = '#05060B';
      ctx.fillRect(0, 0, W, H);
      const vig = ctx.createRadialGradient(W * .5, H * .5, 0, W * .5, H * .5, Math.max(W, H) * .72);
      vig.addColorStop(0, 'transparent');
      vig.addColorStop(1, 'rgba(2,1,10,0.82)');
      ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
      stars.forEach(s => {
        const a = 0.06 + Math.sin(t * s.spd * 7 + s.phase) * 0.04;
        ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200,195,235,${a})`; ctx.fill();
      });
      waves.forEach(w => {
        ctx.beginPath();
        for (let x = 0; x <= W; x += 5) {
          const nx = x / W;
          const fade = Math.min(nx * 5, 1) * Math.min((1 - nx) * 5, 1);
          const y = w.y * H + Math.sin(nx * Math.PI * w.freq * 4 + t * 0.14 + w.phase) * w.amp * H * fade;
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(110,80,185,0.04)`; ctx.lineWidth = 0.7; ctx.stroke();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
}

/* ─── Swan drawing — profile view, facing left ────────────────────────────── */

function drawSwan(ctx: CanvasRenderingContext2D, cx: number, cy: number, R: number, t: number) {
  const floatY = Math.sin(t * 0.28) * R * 0.02;
  const breathe = Math.sin(t * 0.45);

  // Swan body — offset right of center, slightly below
  const bCx = cx + R * 0.09;
  const bCy = cy + R * 0.18 + floatY;
  const bRx = R * 0.44;           // horizontal radius
  const bRy = R * 0.21;           // vertical radius
  const bRot = -0.14;             // gentle backward tilt

  // Neck root — upper-left portion of the body
  const nRootX = bCx - bRx * 0.38;
  const nRootY = bCy - bRy * 0.68;
  const nWideW = R * 0.058;       // neck width at body
  const nNarrowW = R * 0.032;     // neck width at head

  // Head — upper-left area
  const hCx = cx - R * 0.40;
  const hCy = cy - R * 0.36 + floatY;
  const hRx = R * 0.092;
  const hRy = R * 0.068;
  const hRot = -0.38;

  // Bezier control points for the S-curve neck
  // Right (outer) edge of neck — sweeps out then back in
  const nROx1 = nRootX - R * 0.02, nROy1 = nRootY - R * 0.18;
  const nROx2 = hCx + R * 0.10,    nROy2 = hCy + R * 0.14;
  const nROendX = hCx + R * 0.06,  nROendY = hCy + hRy * 0.5;

  // Left (inner) edge of neck
  const nLIx1 = hCx - R * 0.00,    nLIy1 = hCy + R * 0.16;
  const nLIx2 = nRootX - R * 0.14, nLIy2 = nRootY - R * 0.14;
  const nLIendX = nRootX - nWideW,  nLIendY = nRootY;

  // ── Pass 1: violet rim glow (shadow pass) ──
  ctx.save();
  ctx.shadowBlur = R * 0.30;
  ctx.shadowColor = `rgba(139,92,246,${0.40 + breathe * 0.12})`;
  ctx.fillStyle = 'rgba(55,18,120,0.65)';

  // body
  ctx.beginPath();
  ctx.ellipse(bCx, bCy, bRx, bRy, bRot, 0, Math.PI * 2);
  ctx.fill();

  // neck
  ctx.beginPath();
  ctx.moveTo(nRootX + nWideW, nRootY);
  ctx.bezierCurveTo(nROx1 + nWideW, nROy1, nROx2, nROy2, nROendX, nROendY);
  ctx.lineTo(hCx - nNarrowW, hCy + hRy * 0.4);
  ctx.bezierCurveTo(nLIx1, nLIy1, nLIx2, nLIy2, nLIendX, nLIendY);
  ctx.closePath();
  ctx.fill();

  // head
  ctx.beginPath();
  ctx.ellipse(hCx, hCy, hRx, hRy, hRot, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // ── Pass 2: dark swan body ──
  const dark = 'rgba(5,2,14,0.97)';

  // body
  ctx.beginPath();
  ctx.ellipse(bCx, bCy, bRx, bRy, bRot, 0, Math.PI * 2);
  ctx.fillStyle = dark;
  ctx.fill();

  // wing fold — subtle arc suggestion on upper body surface
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(bCx + R * 0.06, bCy - bRy * 0.22, bRx * 0.66, bRy * 0.55, bRot - 0.08, -Math.PI * 0.88, -Math.PI * 0.08);
  ctx.strokeStyle = `rgba(120,80,200,${0.14 + breathe * 0.04})`;
  ctx.lineWidth = R * 0.018;
  ctx.stroke();
  ctx.restore();

  // tail — slight flare on right of body
  ctx.save();
  ctx.beginPath();
  const tX = bCx + bRx * 0.82;
  const tY = bCy - bRy * 0.1;
  ctx.moveTo(tX, tY);
  ctx.bezierCurveTo(tX + R * 0.08, tY - R * 0.08, tX + R * 0.12, tY + R * 0.06, tX + R * 0.04, tY + R * 0.09);
  ctx.lineTo(tX, tY + R * 0.02);
  ctx.closePath();
  ctx.fillStyle = dark;
  ctx.fill();
  ctx.restore();

  // neck
  ctx.beginPath();
  ctx.moveTo(nRootX + nWideW, nRootY);
  ctx.bezierCurveTo(nROx1 + nWideW, nROy1, nROx2, nROy2, nROendX, nROendY);
  ctx.lineTo(hCx - nNarrowW, hCy + hRy * 0.4);
  ctx.bezierCurveTo(nLIx1, nLIy1, nLIx2, nLIy2, nLIendX, nLIendY);
  ctx.closePath();
  ctx.fillStyle = dark;
  ctx.fill();

  // head
  ctx.beginPath();
  ctx.ellipse(hCx, hCy, hRx, hRy, hRot, 0, Math.PI * 2);
  ctx.fillStyle = dark;
  ctx.fill();

  // beak — tiny muted gold triangle
  const bkX = hCx - hRx * 0.88 + R * 0.005;
  const bkY = hCy + R * 0.006;
  ctx.beginPath();
  ctx.moveTo(bkX, bkY);
  ctx.lineTo(bkX - R * 0.058, bkY + R * 0.008);
  ctx.lineTo(bkX - R * 0.052, bkY + R * 0.024);
  ctx.lineTo(bkX + R * 0.006, bkY + R * 0.016);
  ctx.closePath();
  ctx.fillStyle = 'rgba(184,154,60,0.38)';
  ctx.fill();

  // ── Pass 3: subtle lavender rim on edges ──
  const rimA = 0.07 + breathe * 0.03;
  ctx.save();
  ctx.strokeStyle = `rgba(183,148,246,${rimA})`;
  ctx.lineWidth = R * 0.011;

  // body
  ctx.beginPath();
  ctx.ellipse(bCx, bCy, bRx, bRy, bRot, 0, Math.PI * 2);
  ctx.stroke();

  // neck outer edge
  ctx.beginPath();
  ctx.moveTo(nRootX + nWideW, nRootY);
  ctx.bezierCurveTo(nROx1 + nWideW, nROy1, nROx2, nROy2, nROendX, nROendY);
  ctx.stroke();

  // head
  ctx.beginPath();
  ctx.ellipse(hCx, hCy, hRx, hRy, hRot, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

/* ─── Black Swan Field Core ───────────────────────────────────────────────── */

function BlackSwanCore() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf: number;
    let t = 0;

    const particles = Array.from({ length: 20 }, () => ({
      angle: Math.random() * Math.PI * 2,
      dist: 0.38 + Math.random() * 0.50,
      speed: (0.002 + Math.random() * 0.003) * (Math.random() > .5 ? 1 : -1),
      r: 0.5 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2,
      cyan: Math.random() > 0.7,
    }));

    const draw = () => {
      t += 0.012;
      const S = canvas.width;
      const cx = S / 2, cy = S / 2;
      const R = S * 0.36;
      const breathe = Math.sin(t * 0.45);
      const breatheScale = 1 + breathe * 0.020;

      ctx.clearRect(0, 0, S, S);

      // Outer halos
      const h3 = ctx.createRadialGradient(cx, cy, R * 1.05, cx, cy, R * 1.9);
      h3.addColorStop(0, `rgba(109,60,240,${0.045 + breathe * 0.012})`);
      h3.addColorStop(1, 'transparent');
      ctx.fillStyle = h3;
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.9, 0, Math.PI * 2); ctx.fill();

      const h2 = ctx.createRadialGradient(cx, cy, R * 0.72, cx, cy, R * 1.32);
      h2.addColorStop(0, `rgba(139,92,246,${0.09 + breathe * 0.022})`);
      h2.addColorStop(1, 'transparent');
      ctx.fillStyle = h2;
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.32, 0, Math.PI * 2); ctx.fill();

      // Field sphere shell — the circular boundary
      const shellR = R * breatheScale;
      const shellG = ctx.createRadialGradient(cx, cy, shellR * 0.80, cx, cy, shellR);
      shellG.addColorStop(0, `rgba(109,60,240,${0.04 + breathe * 0.015})`);
      shellG.addColorStop(0.65, `rgba(139,92,246,${0.08 + breathe * 0.025})`);
      shellG.addColorStop(1, `rgba(183,148,246,${0.14 + breathe * 0.04})`);
      ctx.fillStyle = shellG;
      ctx.beginPath(); ctx.arc(cx, cy, shellR, 0, Math.PI * 2); ctx.fill();

      // Shell edge ring
      ctx.beginPath();
      ctx.arc(cx, cy, shellR, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(183,148,246,${0.13 + breathe * 0.05})`;
      ctx.lineWidth = 1.1; ctx.stroke();

      // Interior fill — deep void
      const interior = ctx.createRadialGradient(cx, cy, 0, cx, cy, shellR * 0.88);
      interior.addColorStop(0, 'rgba(12,5,32,0.70)');
      interior.addColorStop(0.65, 'rgba(8,3,22,0.60)');
      interior.addColorStop(1, 'transparent');
      ctx.fillStyle = interior;
      ctx.beginPath(); ctx.arc(cx, cy, shellR * 0.88, 0, Math.PI * 2); ctx.fill();

      // Orbital arc A — elliptical tilted ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.048);
      ctx.scale(1, 0.26);
      ctx.beginPath();
      ctx.arc(0, 0, R * 1.20, 0.4, Math.PI * 1.85);
      ctx.strokeStyle = `rgba(139,92,246,${0.18 + breathe * 0.05})`;
      ctx.lineWidth = 0.85; ctx.stroke();
      // orbital dot
      const aox = Math.cos(t * 0.4) * R * 1.20;
      const aoy = Math.sin(t * 0.4) * R * 1.20;
      ctx.beginPath(); ctx.arc(aox, aoy, 2.0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(183,148,246,0.82)'; ctx.fill();
      ctx.restore();

      // Orbital arc B — counter-rotate
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-t * 0.030 + 1.1);
      ctx.scale(0.26, 1);
      ctx.beginPath();
      ctx.arc(0, 0, R * 1.13, 0.9, Math.PI * 2.1);
      ctx.strokeStyle = `rgba(34,199,232,${0.11 + breathe * 0.035})`;
      ctx.lineWidth = 0.65; ctx.stroke();
      ctx.restore();

      // Swan halo — a focused glow behind where the swan sits
      const shCy = cy + R * 0.05;
      const shR = R * 0.52;
      const swanHalo = ctx.createRadialGradient(cx, shCy, 0, cx, shCy, shR);
      swanHalo.addColorStop(0, `rgba(139,92,246,${0.13 + breathe * 0.05})`);
      swanHalo.addColorStop(0.55, `rgba(109,60,240,${0.05 + breathe * 0.015})`);
      swanHalo.addColorStop(1, 'transparent');
      ctx.fillStyle = swanHalo;
      ctx.beginPath(); ctx.arc(cx, shCy, shR, 0, Math.PI * 2); ctx.fill();

      // The Black Swan
      drawSwan(ctx, cx, cy, R, t);

      // Particles drifting inside sphere
      particles.forEach(p => {
        p.angle += p.speed;
        const dist = p.dist * R;
        const px = cx + Math.cos(p.angle) * dist;
        const py = cy + Math.sin(p.angle) * dist * 0.72;
        if (Math.hypot(px - cx, py - cy) < R * 0.90) {
          const a = (0.18 + Math.sin(p.angle * 2 + t + p.phase) * 0.12) * 0.55;
          const col = p.cyan ? '34,199,232' : '183,148,246';
          ctx.beginPath(); ctx.arc(px, py, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${col},${a})`; ctx.fill();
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
      width={340}
      height={340}
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
}

/* ─── Portal Card ─────────────────────────────────────────────────────────── */

interface PortalCardProps {
  symbol: string;
  title: string;
  description: string;
  accentHex: string;
  accentRgb: string;
  onClick: () => void;
}

function PortalCard({ symbol, title, description, accentHex, accentRgb, onClick }: PortalCardProps) {
  return (
    <button
      onClick={onClick}
      className="group w-full text-left border rounded-sm px-5 py-4 relative overflow-hidden"
      style={{
        borderColor: 'rgba(139,92,246,0.15)',
        background: 'rgba(10,6,26,0.65)',
        transition: 'border-color 0.4s, background 0.4s, box-shadow 0.4s',
      }}
      onMouseEnter={e => {
        const el = e.currentTarget;
        el.style.borderColor = accentHex + '66';
        el.style.background = `rgba(${accentRgb},0.08)`;
        el.style.boxShadow = `0 0 22px rgba(${accentRgb},0.1), inset 0 0 16px rgba(${accentRgb},0.05)`;
      }}
      onMouseLeave={e => {
        const el = e.currentTarget;
        el.style.borderColor = 'rgba(139,92,246,0.15)';
        el.style.background = 'rgba(10,6,26,0.65)';
        el.style.boxShadow = 'none';
      }}
    >
      <div className="absolute left-0 top-3 bottom-3 w-[1px] opacity-0 group-hover:opacity-100"
        style={{ background: `linear-gradient(to bottom, transparent, rgba(${accentRgb},0.7), transparent)`, transition: 'opacity 0.4s' }} />
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 rounded-sm pointer-events-none"
        style={{ background: `radial-gradient(ellipse at 0% 50%, rgba(${accentRgb},0.07) 0%, transparent 65%)`, transition: 'opacity 0.5s' }} />
      <div className="relative flex items-start gap-3.5">
        <span className="text-sm mt-0.5 flex-shrink-0" style={{ color: accentHex + 'cc', fontFamily: 'var(--font-ui)' }}>
          {symbol}
        </span>
        <div>
          <div className="text-[11px] font-semibold tracking-[0.2em] mb-1.5" style={{ color: '#F3F2EF', fontFamily: 'var(--font-display)' }}>
            {title.toUpperCase()}
          </div>
          <div className="text-[10px] leading-relaxed" style={{ color: '#666B7A', fontFamily: 'var(--font-ui)' }}>
            {description}
          </div>
        </div>
      </div>
    </button>
  );
}

/* ─── Gateway ─────────────────────────────────────────────────────────────── */

export function VTPGateway() {
  const { setView } = useGameStore();

  return (
    <div className="relative w-full h-full overflow-hidden" style={{ background: '#05060B' }}>
      <FieldBackground />

      <div className="absolute inset-0 z-10 flex items-center justify-center px-6 sm:px-10 lg:px-0">
        <div className="w-full max-w-6xl flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-0">

          {/* Left: Brand + Title */}
          <motion.div
            className="flex-shrink-0 text-center lg:text-left"
            style={{ width: 'clamp(240px, 32vw, 400px)' }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div style={{ fontFamily: 'var(--font-ui)', fontSize: '8px', fontWeight: 700, letterSpacing: '0.55em', color: '#B89A3C', opacity: 0.55, marginBottom: '1.5rem' }}>
              BLACK SWAN TRAPPER
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.75rem, 3.4vw, 3rem)', fontWeight: 800, letterSpacing: '0.055em', lineHeight: 1.06, color: '#F3F2EF', marginBottom: '1.5rem' }}>
              VOLATILITY<br />
              <span style={{ color: '#8B5CF6', textShadow: '0 0 36px rgba(139,92,246,0.3), 0 0 72px rgba(109,60,240,0.12)' }}>
                TRANSMISSION
              </span><br />
              PROTOCOL
            </h1>
            <p style={{ fontFamily: 'var(--font-ui)', fontSize: '10px', letterSpacing: '0.1em', lineHeight: 1.9, color: '#666B7A' }}>
              Master the Greeks. Balance the Quadrants.<br />
              Transmit Equilibrium.
            </p>
            <div className="mt-10 hidden lg:block" style={{ fontFamily: 'var(--font-ui)', fontSize: '8px', letterSpacing: '0.42em', color: '#666B7A', opacity: 0.4 }}>
              VTP v0.9.7 BETA
            </div>
          </motion.div>

          {/* Center: Black Swan Field Core */}
          <motion.div
            className="flex-shrink-0 flex items-center justify-center"
            style={{ width: 'clamp(200px, 26vw, 340px)', height: 'clamp(200px, 26vw, 340px)' }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 2.2, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <BlackSwanCore />
          </motion.div>

          {/* Right: Portal cards */}
          <motion.div
            className="flex flex-col flex-shrink-0 w-full sm:w-auto"
            style={{ width: 'clamp(220px, 26vw, 295px)', gap: '10px' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 0.5, ease: 'easeOut' }}
          >
            <PortalCard symbol="◈" title="Enter Control Center" description="Monitor volatility, Greeks, quadrants, and protocol status." accentHex="#8B5CF6" accentRgb="139,92,246" onClick={() => setView('control-center')} />
            <PortalCard symbol="◯" title="Enter Still Water Basin" description="Enter the first training realm and begin calibration." accentHex="#22C7E8" accentRgb="34,199,232" onClick={() => setView('still-water-basin')} />
            <PortalCard symbol="⟳" title="View Protocol States" description="Study the five elemental states and terrain logic." accentHex="#B89A3C" accentRgb="184,154,60" onClick={() => setView('protocol-states')} />
          </motion.div>

        </div>
      </div>

      <div className="absolute bottom-5 inset-x-0 text-center z-10" style={{ fontFamily: 'var(--font-ui)', fontSize: '8px', letterSpacing: '0.42em', color: '#666B7A', opacity: 0.3 }}>
        GAME FIRST &nbsp;·&nbsp; MOCK FIRST &nbsp;·&nbsp; BEHAVIOR FIRST
      </div>
    </div>
  );
}
