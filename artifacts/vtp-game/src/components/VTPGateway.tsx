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

    // Sparse outer stars only
    const stars = Array.from({ length: 48 }, () => ({
      x: Math.random(), y: Math.random(),
      r: 0.3 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
      spd: 0.004 + Math.random() * 0.005,
    }));

    // Faint waveform lines across the full width, low opacity
    const waves = Array.from({ length: 6 }, (_, i) => ({
      y: 0.18 + i * 0.13, phase: i * 1.1,
      freq: 0.9 + Math.random() * 0.7, amp: 0.006 + Math.random() * 0.009, spd: 0.15,
    }));

    let t = 0;
    const draw = () => {
      t += 0.011;
      const { width: W, height: H } = canvas;

      ctx.fillStyle = '#05060B';
      ctx.fillRect(0, 0, W, H);

      // Vignette
      const vig = ctx.createRadialGradient(W * .5, H * .5, 0, W * .5, H * .5, Math.max(W, H) * .75);
      vig.addColorStop(0, 'transparent');
      vig.addColorStop(1, 'rgba(2,1,10,0.8)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      // Stars
      stars.forEach(s => {
        const a = 0.07 + Math.sin(t * s.spd * 7 + s.phase) * 0.05;
        ctx.beginPath();
        ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200,195,235,${a})`;
        ctx.fill();
      });

      // Waveforms — fade out toward edges
      waves.forEach(w => {
        ctx.beginPath();
        for (let x = 0; x <= W; x += 5) {
          const nx = x / W;
          const fade = Math.min(nx * 5, 1) * Math.min((1 - nx) * 5, 1);
          const y = w.y * H + Math.sin(nx * Math.PI * w.freq * 4 + t * w.spd + w.phase) * w.amp * H;
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(110,80,185,0.045)`;
        ctx.lineWidth = 0.7;
        ctx.stroke();
      });

      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
}

/* ─── Quantum Sphere — the living centerpiece ─────────────────────────────── */

function QuantumSphere() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf: number;
    let t = 0;

    // Particles orbiting the sphere
    const ORBS = 18;
    const orbs = Array.from({ length: ORBS }, (_, i) => ({
      angle: (i / ORBS) * Math.PI * 2,
      dist: 0.52 + Math.random() * 0.18,   // fraction of sphere radius
      speed: (0.004 + Math.random() * 0.006) * (Math.random() > .5 ? 1 : -1),
      r: 0.7 + Math.random() * 1.0,
      cyan: Math.random() > 0.75,
    }));

    const draw = () => {
      t += 0.012;
      const S = canvas.width;   // square canvas
      const cx = S / 2, cy = S / 2;
      const R = S * 0.34;        // primary sphere radius

      ctx.clearRect(0, 0, S, S);

      const breathScale = 1 + Math.sin(t * 0.45) * 0.025;

      /* ── Outer halo layers ── */
      const halo3 = ctx.createRadialGradient(cx, cy, R * 1.1, cx, cy, R * 2.2);
      halo3.addColorStop(0, `rgba(109,60,240,${0.06 + Math.sin(t * .4) * 0.02})`);
      halo3.addColorStop(1, 'transparent');
      ctx.fillStyle = halo3;
      ctx.beginPath(); ctx.arc(cx, cy, R * 2.2, 0, Math.PI * 2); ctx.fill();

      const halo2 = ctx.createRadialGradient(cx, cy, R * 0.7, cx, cy, R * 1.45);
      halo2.addColorStop(0, `rgba(139,92,246,${0.12 + Math.sin(t * .35) * 0.03})`);
      halo2.addColorStop(1, 'transparent');
      ctx.fillStyle = halo2;
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.45, 0, Math.PI * 2); ctx.fill();

      /* ── Mist ring around sphere ── */
      const mistR = R * 1.12 * breathScale;
      const mist = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, mistR);
      mist.addColorStop(0, `rgba(183,148,246,${0.08 + Math.sin(t * .5) * 0.03})`);
      mist.addColorStop(1, 'transparent');
      ctx.fillStyle = mist;
      ctx.beginPath(); ctx.arc(cx, cy, mistR, 0, Math.PI * 2); ctx.fill();

      /* ── Primary sphere body ── */
      const sR = R * breathScale;
      const sphereGrad = ctx.createRadialGradient(cx - R * 0.22, cy - R * 0.22, 0, cx, cy, sR);
      sphereGrad.addColorStop(0,   'rgba(183,148,246,0.95)');   // --c-lavender highlight
      sphereGrad.addColorStop(0.28,'rgba(139,92,246,0.88)');    // --c-violet
      sphereGrad.addColorStop(0.6, 'rgba(109,60,240,0.82)');    // --c-amethyst
      sphereGrad.addColorStop(1,   'rgba(30,10,80,0.92)');      // deep shadow
      ctx.fillStyle = sphereGrad;
      ctx.beginPath(); ctx.arc(cx, cy, sR, 0, Math.PI * 2); ctx.fill();

      /* ── Specular sheen ── */
      const sheen = ctx.createRadialGradient(cx - R * 0.28, cy - R * 0.3, 0, cx - R * 0.1, cy - R * 0.1, R * 0.55);
      sheen.addColorStop(0,   `rgba(255,255,255,${0.12 + Math.sin(t * .6) * 0.03})`);
      sheen.addColorStop(0.5, 'rgba(220,200,255,0.04)');
      sheen.addColorStop(1,   'transparent');
      ctx.fillStyle = sheen;
      ctx.beginPath(); ctx.arc(cx, cy, sR, 0, Math.PI * 2); ctx.fill();

      /* ── Orbital arc A — elliptical, tilted ── */
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.06);
      ctx.scale(1, 0.32);
      ctx.beginPath();
      ctx.arc(0, 0, R * 1.28, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(139,92,246,${0.28 + Math.sin(t * .4) * 0.08})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      // small dot on orbit A
      const aX = Math.cos(t * 0.45) * R * 1.28;
      const aY = Math.sin(t * 0.45) * R * 1.28;
      ctx.beginPath(); ctx.arc(aX, aY, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(183,148,246,0.9)'; ctx.fill();
      ctx.restore();

      /* ── Orbital arc B — counter-rotating, different tilt ── */
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-t * 0.038 + 0.9);
      ctx.scale(0.3, 1);
      ctx.beginPath();
      ctx.arc(0, 0, R * 1.22, 0.4, Math.PI * 1.85);
      ctx.strokeStyle = `rgba(34,199,232,${0.18 + Math.sin(t * .5 + 1) * 0.06})`;
      ctx.lineWidth = 0.9;
      ctx.stroke();
      // small dot on orbit B
      const bX = Math.cos(-t * 0.38 + 1.2) * R * 1.22;
      const bY = Math.sin(-t * 0.38 + 1.2) * R * 1.22;
      ctx.beginPath(); ctx.arc(bX, bY, 2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(34,199,232,0.85)'; ctx.fill();
      ctx.restore();

      /* ── Floating micro-orbs around the sphere ── */
      orbs.forEach(orb => {
        orb.angle += orb.speed;
        const dist = orb.dist * R;
        const ox = cx + Math.cos(orb.angle) * dist;
        const oy = cy + Math.sin(orb.angle) * dist * 0.55; // slight ellipse
        const a = 0.35 + Math.sin(orb.angle * 2 + t) * 0.2;
        const col = orb.cyan ? '34,199,232' : '183,148,246';
        ctx.beginPath(); ctx.arc(ox, oy, orb.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${col},${a})`;
        ctx.fill();
      });

      /* ── Inner core glow ── */
      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.45);
      core.addColorStop(0, `rgba(230,215,255,${0.22 + Math.sin(t * .7) * 0.07})`);
      core.addColorStop(0.5,'rgba(183,148,246,0.08)');
      core.addColorStop(1,  'transparent');
      ctx.fillStyle = core;
      ctx.beginPath(); ctx.arc(cx, cy, R * 0.45, 0, Math.PI * 2); ctx.fill();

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
      {/* Left field-connection accent line */}
      <div
        className="absolute left-0 top-3 bottom-3 w-[1px] opacity-0 group-hover:opacity-100"
        style={{
          background: `linear-gradient(to bottom, transparent, rgba(${accentRgb},0.7), transparent)`,
          transition: 'opacity 0.4s',
        }}
      />
      {/* Inner left glow on hover */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 rounded-sm pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at 0% 50%, rgba(${accentRgb},0.07) 0%, transparent 65%)`,
          transition: 'opacity 0.5s',
        }}
      />

      <div className="relative flex items-start gap-3.5">
        <span
          className="text-sm mt-0.5 flex-shrink-0"
          style={{ color: accentHex + 'cc', fontFamily: 'var(--font-ui)' }}
        >
          {symbol}
        </span>
        <div>
          <div
            className="text-[11px] font-semibold tracking-[0.2em] mb-1.5"
            style={{ color: '#F3F2EF', fontFamily: 'var(--font-display)' }}
          >
            {title.toUpperCase()}
          </div>
          <div
            className="text-[10px] leading-relaxed"
            style={{ color: '#666B7A', fontFamily: 'var(--font-ui)' }}
          >
            {description}
          </div>
        </div>
      </div>
    </button>
  );
}

/* ─── Main Gateway ────────────────────────────────────────────────────────── */

export function VTPGateway() {
  const { setView } = useGameStore();

  return (
    <div className="relative w-full h-full overflow-hidden" style={{ background: '#05060B' }}>
      <FieldBackground />

      {/*
        Desktop:  [title · sphere · cards]  — 3 columns
        Tablet:   [title / sphere / cards]  — reduce sphere, flex-col
        Mobile:   [title / sphere / cards]  — small sphere, full-width cards
      */}
      <div className="absolute inset-0 z-10 flex items-center justify-center px-6 sm:px-10 lg:px-0">

        {/* ── Desktop / Tablet layout ── */}
        <div className="w-full max-w-6xl flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-0">

          {/* Left: Brand + Title */}
          <motion.div
            className="flex-shrink-0 text-center lg:text-left"
            style={{ width: 'clamp(240px, 32vw, 400px)' }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Eyebrow */}
            <div
              className="mb-6"
              style={{
                fontFamily: 'var(--font-ui)',
                fontSize: '8px',
                fontWeight: 700,
                letterSpacing: '0.55em',
                color: '#B89A3C',
                opacity: 0.55,
              }}
            >
              BLACK SWAN TRAPPER
            </div>

            {/* Hero title */}
            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.75rem, 3.4vw, 3rem)',
                fontWeight: 800,
                letterSpacing: '0.055em',
                lineHeight: 1.06,
                color: '#F3F2EF',
                marginBottom: '1.5rem',
              }}
            >
              VOLATILITY<br />
              <span
                style={{
                  color: '#8B5CF6',
                  textShadow: '0 0 36px rgba(139,92,246,0.3), 0 0 72px rgba(109,60,240,0.12)',
                }}
              >
                TRANSMISSION
              </span>
              <br />
              PROTOCOL
            </h1>

            {/* Subtitle */}
            <p
              style={{
                fontFamily: 'var(--font-ui)',
                fontSize: '10px',
                letterSpacing: '0.1em',
                lineHeight: 1.9,
                color: '#666B7A',
              }}
            >
              Master the Greeks. Balance the Quadrants.<br />
              Transmit Equilibrium.
            </p>

            {/* Version */}
            <div
              className="mt-10 hidden lg:block"
              style={{
                fontFamily: 'var(--font-ui)',
                fontSize: '8px',
                letterSpacing: '0.42em',
                color: '#666B7A',
                opacity: 0.45,
              }}
            >
              VTP v0.9.7 BETA
            </div>
          </motion.div>

          {/* Center: Quantum Sphere */}
          <motion.div
            className="flex-shrink-0 flex items-center justify-center"
            style={{
              width:  'clamp(160px, 22vw, 300px)',
              height: 'clamp(160px, 22vw, 300px)',
            }}
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 2.0, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <QuantumSphere />
          </motion.div>

          {/* Right: Portal cards */}
          <motion.div
            className="flex flex-col flex-shrink-0 w-full sm:w-auto"
            style={{ width: 'clamp(220px, 26vw, 295px)', gap: '10px' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 0.5, ease: 'easeOut' }}
          >
            <PortalCard
              symbol="◈"
              title="Enter Control Center"
              description="Monitor volatility, Greeks, quadrants, and protocol status."
              accentHex="#8B5CF6"
              accentRgb="139,92,246"
              onClick={() => setView('control-center')}
            />
            <PortalCard
              symbol="◯"
              title="Enter Still Water Basin"
              description="Enter the first training realm and begin calibration."
              accentHex="#22C7E8"
              accentRgb="34,199,232"
              onClick={() => setView('still-water-basin')}
            />
            <PortalCard
              symbol="⟳"
              title="View Protocol States"
              description="Study the five elemental states and terrain logic."
              accentHex="#B89A3C"
              accentRgb="184,154,60"
              onClick={() => setView('protocol-states')}
            />
          </motion.div>

        </div>
      </div>

      {/* Bottom mantra */}
      <div
        className="absolute bottom-5 inset-x-0 text-center z-10"
        style={{
          fontFamily: 'var(--font-ui)',
          fontSize: '8px',
          letterSpacing: '0.42em',
          color: '#666B7A',
          opacity: 0.35,
        }}
      >
        GAME FIRST &nbsp;·&nbsp; MOCK FIRST &nbsp;·&nbsp; BEHAVIOR FIRST
      </div>
    </div>
  );
}
