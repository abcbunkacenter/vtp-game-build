import { useEffect, useRef } from 'react';
import { useGameStore } from '../engine/vtpGameStore';
import { motion } from 'framer-motion';
import swanSrc from '@assets/VTP_Hero_SS_only_1780885489727.jpg';

/* ─── Background star field ───────────────────────────────────────────────── */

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

    const stars = Array.from({ length: 72 }, () => ({
      x: Math.random(), y: Math.random(),
      r: 0.25 + Math.random() * 1.0,
      phase: Math.random() * Math.PI * 2,
      spd: 0.003 + Math.random() * 0.005,
    }));

    let t = 0;
    const draw = () => {
      t += 0.010;
      const { width: W, height: H } = canvas;
      ctx.fillStyle = '#04030E'; ctx.fillRect(0, 0, W, H);

      // Central atmospheric glow
      const atm = ctx.createRadialGradient(W*.5, H*.48, 0, W*.5, H*.48, Math.max(W,H)*.55);
      atm.addColorStop(0, 'rgba(55,22,130,0.18)');
      atm.addColorStop(0.5, 'rgba(20,8,60,0.10)');
      atm.addColorStop(1, 'transparent');
      ctx.fillStyle = atm; ctx.fillRect(0, 0, W, H);

      // Vignette
      const vig = ctx.createRadialGradient(W*.5, H*.5, 0, W*.5, H*.5, Math.max(W,H)*.78);
      vig.addColorStop(0, 'transparent');
      vig.addColorStop(1, 'rgba(2,1,10,0.90)');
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

/* ─── Black Swan Centerpiece ──────────────────────────────────────────────── */

function BlackSwanCore() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Pre-load swan image
    const img = new Image();
    img.src = swanSrc;
    let imgReady = false;
    img.onload = () => { imgReady = true; };

    let raf: number;
    let t = 0;

    const particles = Array.from({ length: 32 }, () => ({
      angle: Math.random() * Math.PI * 2,
      dist:  0.18 + Math.random() * 0.60,
      speed: (0.0006 + Math.random() * 0.0018) * (Math.random() > .5 ? 1 : -1),
      r:     0.45 + Math.random() * 1.0,
      phase: Math.random() * Math.PI * 2,
      cyan:  Math.random() > 0.62,
    }));

    const draw = () => {
      t += 0.011;
      const S  = canvas.width;
      const cx = S / 2, cy = S / 2;
      const R  = S * 0.44;
      const breathe  = Math.sin(t * 0.42);
      const breathe2 = Math.sin(t * 0.31 + 1.2);
      const N = 6;

      ctx.clearRect(0, 0, S, S);

      // ── 1. Outer atmospheric bloom ──
      const bloom = ctx.createRadialGradient(cx, cy, R * 0.55, cx, cy, R * 1.60);
      bloom.addColorStop(0,   `rgba(100,48,220,${0.12 + breathe * 0.04})`);
      bloom.addColorStop(0.5, `rgba(70,30,170,${0.05 + breathe * 0.02})`);
      bloom.addColorStop(1,   'transparent');
      ctx.fillStyle = bloom;
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.60, 0, Math.PI * 2); ctx.fill();

      // ── 2. Inner geometric web (behind image, very subtle) ──
      ctx.save();
      ctx.translate(cx, cy); ctx.rotate(t * 0.009);
      for (let i = 0; i < N; i++) {
        const a1 = (i / N) * Math.PI * 2;
        for (let j = i + 2; j <= N - 1; j++) {
          const a2 = (j / N) * Math.PI * 2;
          const wr = R * 0.65;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a1) * wr, Math.sin(a1) * wr);
          ctx.lineTo(Math.cos(a2) * wr, Math.sin(a2) * wr);
          ctx.strokeStyle = 'rgba(130,85,220,0.06)'; ctx.lineWidth = 0.5; ctx.stroke();
        }
      }
      ctx.restore();

      // ── 3. Inner ring (just inside image boundary) ──
      ctx.beginPath(); ctx.arc(cx, cy, R * 0.76, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(139,92,246,${0.11 + breathe * 0.04})`; ctx.lineWidth = 0.7; ctx.stroke();

      // ── 4. Swan image in a circular clip ──
      const imgR = R * 0.820;  // radius of the image circle
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, imgR, 0, Math.PI * 2); ctx.clip();

      if (imgReady) {
        // Zoom in 1.22× so the image's own bright circular rim is pushed outside
        // the canvas clip boundary, leaving only the deep-dark swan interior visible.
        const zoomIn = 1.22 + breathe * 0.007;
        const side = imgR * 2 * zoomIn;
        ctx.drawImage(img, cx - side / 2, cy - side / 2, side, side);
      } else {
        // Placeholder while image loads
        const ph = ctx.createRadialGradient(cx, cy - R * 0.08, 0, cx, cy, imgR);
        ph.addColorStop(0, 'rgba(18,5,52,0.95)');
        ph.addColorStop(1, 'rgba(6,2,22,0.98)');
        ctx.fillStyle = ph; ctx.fillRect(cx - imgR, cy - imgR, imgR * 2, imgR * 2);
      }

      // Inner atmosphere overlay — strong dark edge mask to absorb the image's
      // own bright circular rim into the surrounding dark field.
      const vig = ctx.createRadialGradient(cx, cy, imgR * 0.60, cx, cy, imgR);
      vig.addColorStop(0,    'transparent');
      vig.addColorStop(0.48, 'transparent');
      vig.addColorStop(0.68, `rgba(4,1,18,${0.12 + breathe * 0.03})`);
      vig.addColorStop(0.82, `rgba(4,1,18,${0.62 + breathe2 * 0.04})`);
      vig.addColorStop(0.92, `rgba(4,1,18,0.88)`);
      vig.addColorStop(1.00, `rgba(4,1,18,0.97)`);
      ctx.fillStyle = vig;
      ctx.beginPath(); ctx.arc(cx, cy, imgR, 0, Math.PI * 2); ctx.fill();

      // Quantum field sparkle layer INSIDE the image (glowing, fading)
      for (let i = 0; i < 18; i++) {
        const qa = (i / 18) * Math.PI * 2 + t * 0.022;
        const qd = imgR * (0.28 + (i % 3) * 0.20);
        const qx = cx + Math.cos(qa) * qd;
        const qy = cy + Math.sin(qa) * qd * 0.88;
        const qp = Math.sin(t * 1.6 + i * 0.72);
        if (qp > 0.35) {
          const qa2 = (qp - 0.35) * 1.54;
          ctx.beginPath(); ctx.arc(qx, qy, 0.8 + qa2 * 1.5, 0, Math.PI * 2);
          const qcol = i % 3 === 0 ? '200,180,255' : i % 3 === 1 ? '140,200,255' : '255,230,180';
          ctx.fillStyle = `rgba(${qcol},${qa2 * 0.65})`; ctx.fill();
        }
      }

      ctx.restore(); // end image clip

      // ── 5. Glowing rim at image boundary — atmospheric, not a frame ──
      // Outer soft aura first (large, low alpha)
      ctx.save();
      ctx.shadowBlur  = R * 0.10;
      ctx.shadowColor = `rgba(120,60,220,${0.30 + breathe * 0.10})`;
      ctx.strokeStyle = `rgba(130,75,230,${0.22 + breathe * 0.08})`;
      ctx.lineWidth   = 1.0;
      ctx.beginPath(); ctx.arc(cx, cy, imgR, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      // Hair-thin bright accent on top (very subtle)
      ctx.beginPath(); ctx.arc(cx, cy, imgR, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(175,130,255,${0.18 + breathe * 0.06})`; ctx.lineWidth = 0.5; ctx.stroke();

      // ── 6. Outer rings — more visible ──
      ctx.beginPath(); ctx.arc(cx, cy, R * 0.88, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(139,92,246,${0.18 + breathe * 0.06})`; ctx.lineWidth = 0.85; ctx.stroke();

      ctx.beginPath(); ctx.arc(cx, cy, R * 0.90, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(183,148,246,${0.26 + breathe * 0.07})`; ctx.lineWidth = 1.10; ctx.stroke();

      ctx.beginPath(); ctx.arc(cx, cy, R * 1.01, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(139,92,246,${0.10 + breathe * 0.03})`; ctx.lineWidth = 0.50; ctx.stroke();

      // Dashed gold ring
      ctx.save();
      ctx.translate(cx, cy); ctx.rotate(-t * 0.022);
      ctx.setLineDash([7, 13]);
      ctx.beginPath(); ctx.arc(0, 0, R * 0.955, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(184,154,60,${0.14 + breathe * 0.04})`; ctx.lineWidth = 0.65; ctx.stroke();
      ctx.setLineDash([]); ctx.restore();

      // ── 7. Energy nodes on outer ring ──
      const nodeColors: Array<{ rgb: string; glow: string }> = [
        { rgb: '139,92,246',  glow: '109,60,240'  },
        { rgb: '34,199,232',  glow: '20,160,190'  },
        { rgb: '184,154,60',  glow: '145,115,35'  },
        { rgb: '183,148,246', glow: '139,92,246'  },
        { rgb: '34,199,232',  glow: '20,160,190'  },
        { rgb: '109,60,240',  glow: '80,35,190'   },
      ];

      for (let i = 0; i < N; i++) {
        const angle  = (i / N) * Math.PI * 2 + t * 0.015;
        const nx = cx + Math.cos(angle) * R * 0.90;
        const ny = cy + Math.sin(angle) * R * 0.90;
        const col = nodeColors[i];
        const pulse = 0.50 + Math.sin(t * 1.8 + i * 1.05) * 0.16;

        // Node halo
        const ng = ctx.createRadialGradient(nx, ny, 0, nx, ny, R * 0.078);
        ng.addColorStop(0,    `rgba(${col.rgb},${pulse * 0.65})`);
        ng.addColorStop(0.45, `rgba(${col.glow},${pulse * 0.22})`);
        ng.addColorStop(1,    'transparent');
        ctx.fillStyle = ng;
        ctx.beginPath(); ctx.arc(nx, ny, R * 0.078, 0, Math.PI * 2); ctx.fill();

        // Node ring
        ctx.beginPath(); ctx.arc(nx, ny, R * 0.038, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${col.rgb},${pulse * 0.65})`; ctx.lineWidth = 0.9; ctx.stroke();

        // Spoke inward (to the image rim)
        ctx.beginPath();
        ctx.moveTo(nx, ny);
        ctx.lineTo(cx + Math.cos(angle) * imgR, cy + Math.sin(angle) * imgR);
        ctx.strokeStyle = `rgba(${col.rgb},${0.07 + breathe * 0.02})`; ctx.lineWidth = 0.4; ctx.stroke();
      }

      // ── 8. Sparkle points at ring/spoke crossings ──
      for (let i = 0; i < 28; i++) {
        const angle = (i / 28) * Math.PI * 2;
        const sRad  = [imgR, R * 0.90][i % 2];
        const sx = cx + Math.cos(angle) * sRad;
        const sy = cy + Math.sin(angle) * sRad;
        const sp = Math.sin(t * 2.6 + i * 0.78);
        if (sp > 0.52) {
          const sa = (sp - 0.52) * 2.08;
          ctx.beginPath(); ctx.arc(sx, sy, 0.7 + sa * R * 0.008, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(220,205,255,${sa * 0.80})`; ctx.fill();
        }
      }

      // ── 9. Quantum drift particles ──
      particles.forEach(p => {
        p.angle += p.speed;
        const d  = p.dist * R;
        const px = cx + Math.cos(p.angle) * d;
        const py = cy + Math.sin(p.angle) * d * 0.82;
        const a  = (0.10 + Math.sin(p.angle * 2 + t + p.phase) * 0.08) * 0.55;
        const col = p.cyan ? '34,199,232' : '183,148,246';
        ctx.beginPath(); ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${col},${a})`; ctx.fill();
      });

      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={500}
      height={500}
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
}

/* ─── Entrance Gate ───────────────────────────────────────────────────────── */

interface GateProps {
  symbol: string; label: string; sub: string;
  accentHex: string; accentRgb: string;
  onClick: () => void; delay: number;
}

function EntranceGate({ symbol, label, sub, accentHex, accentRgb, onClick, delay }: GateProps) {
  return (
    <motion.button
      onClick={onClick}
      className="relative flex flex-col items-center gap-2 px-6 py-4"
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
        el.style.background   = `rgba(${accentRgb},0.13)`;
        el.style.boxShadow    = `0 0 32px rgba(${accentRgb},0.16), inset 0 0 20px rgba(${accentRgb},0.07)`;
      }}
      onMouseLeave={e => {
        const el = e.currentTarget;
        el.style.borderColor = `rgba(${accentRgb},0.55)`;
        el.style.background   = `rgba(${accentRgb},0.07)`;
        el.style.boxShadow    = `0 0 16px rgba(${accentRgb},0.08), inset 0 0 14px rgba(${accentRgb},0.04)`;
      }}
    >
      {/* Top accent bar */}
      <div
        className="absolute top-0 left-6 right-6 h-[1px]"
        style={{ background: `linear-gradient(to right, transparent, rgba(${accentRgb},0.70), transparent)` }}
      />
      <div style={{ color: accentHex, textShadow: `0 0 14px rgba(${accentRgb},0.70)`, fontFamily: 'var(--font-ui)', fontSize: '14px', lineHeight: 1 }}>
        {symbol}
      </div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: '9px', fontWeight: 700, letterSpacing: '0.20em', color: '#EDEAF5' }}>
        {label.toUpperCase()}
      </div>
      <div style={{ fontFamily: 'var(--font-ui)', fontSize: '8px', letterSpacing: '0.08em', color: '#555B68' }}>
        {sub}
      </div>
    </motion.button>
  );
}

/* ─── Gateway — symmetrical, image-centered ──────────────────────────────── */

export function VTPGateway() {
  const { setView } = useGameStore();

  return (
    <div className="relative w-full h-full overflow-hidden" style={{ background: '#04030E' }}>
      <FieldBackground />

      <div
        className="absolute inset-0 z-10 flex flex-col items-center"
        style={{ padding: '14px 24px 12px', justifyContent: 'space-between' }}
      >

        {/* Branding */}
        <motion.div
          className="flex flex-col items-center text-center flex-shrink-0"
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

        {/* Swan Mandala */}
        <motion.div
          className="flex-shrink-0"
          style={{
            width:  'min(45vw, calc(100vh - 230px), 460px)',
            height: 'min(45vw, calc(100vh - 230px), 460px)',
          }}
          initial={{ opacity: 0, scale: 0.90 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 2.2, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
        >
          <BlackSwanCore />
        </motion.div>

        {/* Entrance Gates */}
        <div className="flex flex-col items-center flex-shrink-0" style={{ gap: '8px' }}>
          <div style={{ fontFamily: 'var(--font-ui)', fontSize: '7.5px', letterSpacing: '0.38em', color: '#666B7A', opacity: 0.45 }}>
            — SELECT ENTRY POINT —
          </div>
          <div className="flex items-stretch justify-center" style={{ gap: '10px', flexWrap: 'wrap' }}>
            <EntranceGate symbol="◈" label="Control Center" sub="Greeks · Quadrants"
              accentHex="#8B5CF6" accentRgb="139,92,246"
              onClick={() => setView('control-center')} delay={0.10} />
            <EntranceGate symbol="◯" label="Still Water Basin" sub="Training Realm"
              accentHex="#22C7E8" accentRgb="34,199,232"
              onClick={() => setView('still-water-basin')} delay={0.18} />
            <EntranceGate symbol="⟳" label="Protocol States" sub="Elemental Terrain"
              accentHex="#B89A3C" accentRgb="184,154,60"
              onClick={() => setView('protocol-states')} delay={0.26} />
          </div>
          <div style={{ fontFamily: 'var(--font-ui)', fontSize: '7px', letterSpacing: '0.40em', color: '#666B7A', opacity: 0.22 }}>
            VTP v0.9.7 BETA
          </div>
        </div>

      </div>
    </div>
  );
}
