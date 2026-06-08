import { useEffect, useRef } from 'react';
import { useGameStore } from '../engine/vtpGameStore';
import { motion } from 'framer-motion';

function QuantumFieldBackground() {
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

    // Sparse stars — in the outer regions
    const STAR_COUNT = 55;
    const stars = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.3 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      speed: 0.003 + Math.random() * 0.005,
    }));

    // Drifting particles — concentrated in the center band
    const PARTICLE_COUNT = 45;
    const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
      // x in center band (0.25 to 0.75)
      x: 0.25 + Math.random() * 0.5,
      y: 0.1 + Math.random() * 0.8,
      r: 0.5 + Math.random() * 1.2,
      vx: (Math.random() - 0.5) * 0.00025,
      vy: -0.00008 - Math.random() * 0.00015,
      life: Math.random(),
      lifeSpeed: 0.0015 + Math.random() * 0.002,
      color: Math.random() > 0.6 ? 'cyan' : 'purple',
    }));

    // Waveform interference lines in center
    const waveLines = Array.from({ length: 7 }, (_, i) => ({
      y: 0.2 + i * 0.1,
      phase: i * 0.95,
      freq: 1.0 + Math.random() * 0.8,
      amp: 0.008 + Math.random() * 0.014,
      speed: 0.18 + Math.random() * 0.12,
    }));

    // Mist wisps — soft ellipses drifting in center band
    const MIST_COUNT = 8;
    const mists = Array.from({ length: MIST_COUNT }, () => ({
      x: 0.2 + Math.random() * 0.6,
      y: 0.25 + Math.random() * 0.5,
      rx: 0.08 + Math.random() * 0.14,
      ry: 0.04 + Math.random() * 0.07,
      phase: Math.random() * Math.PI * 2,
      drift: (Math.random() - 0.5) * 0.0001,
    }));

    // One large imperfect arc
    let arcAngle = 0;
    let t = 0;

    const draw = () => {
      t += 0.012;
      arcAngle += 0.00016;

      const W = canvas.width;
      const H = canvas.height;

      // Gravity well is center of the canvas
      const gwx = W * 0.5;
      const gwy = H * 0.5;
      const arcR = Math.min(W, H) * 0.37;
      const breathe = Math.sin(t * 0.38) * 0.5 + 0.5;

      // Clear to deep near-black
      ctx.fillStyle = '#060410';
      ctx.fillRect(0, 0, W, H);

      // Vignette — darken edges, open center
      const vignette = ctx.createRadialGradient(gwx, gwy, 0, gwx, gwy, Math.max(W, H) * 0.75);
      vignette.addColorStop(0, 'transparent');
      vignette.addColorStop(0.55, 'rgba(4,2,12,0.18)');
      vignette.addColorStop(1, 'rgba(2,1,8,0.78)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, W, H);

      // Soft violet energy haze — the ambient quantum field core
      const hazeR = Math.min(W, H) * 0.42;
      const haze = ctx.createRadialGradient(gwx, gwy, 0, gwx, gwy, hazeR);
      haze.addColorStop(0, `rgba(110,75,185,${0.06 + breathe * 0.04})`);
      haze.addColorStop(0.4, `rgba(80,50,140,${0.04 + breathe * 0.02})`);
      haze.addColorStop(1, 'transparent');
      ctx.fillStyle = haze;
      ctx.beginPath();
      ctx.arc(gwx, gwy, hazeR, 0, Math.PI * 2);
      ctx.fill();

      // Mist wisps — drifting soft blobs in center band
      mists.forEach((m, i) => {
        m.x += m.drift;
        if (m.x < 0.15 || m.x > 0.85) m.drift *= -1;
        const phase = t * 0.5 + m.phase;
        const mx = m.x * W;
        const my = m.y * H + Math.sin(phase) * H * 0.018;
        const rx = m.rx * W;
        const ry = m.ry * H;
        const alpha = (0.022 + Math.sin(phase + i) * 0.01) * (1 - Math.abs(m.x - 0.5) * 1.2);

        ctx.save();
        ctx.translate(mx, my);
        ctx.scale(1, ry / rx);
        const mg = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
        const col = i % 3 === 0 ? '70,180,200' : '130,90,210';
        mg.addColorStop(0, `rgba(${col},${Math.max(0, alpha)})`);
        mg.addColorStop(1, 'transparent');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Waveform interference lines — center-weighted, fade toward edges
      waveLines.forEach((line) => {
        const y = line.y * H;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 5) {
          const normX = x / W;
          // fade out toward left and right thirds
          const edgeFade = Math.min(normX * 4, 1) * Math.min((1 - normX) * 4, 1);
          const wave = Math.sin(normX * Math.PI * line.freq * 3 + t * line.speed + line.phase) * line.amp * H;
          if (x === 0) ctx.moveTo(x, y + wave);
          else ctx.lineTo(x, y + wave);
        }
        ctx.strokeStyle = `rgba(100,75,175,${0.05 * (0.8 + breathe * 0.2)})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      });

      // Stars — outer regions, quiet presence
      stars.forEach((s) => {
        const alpha = 0.08 + Math.sin(t * s.speed * 6 + s.phase) * 0.06;
        ctx.beginPath();
        ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200,195,230,${alpha})`;
        ctx.fill();
      });

      // Drifting particles — center band
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life += p.lifeSpeed;
        if (p.life > 1 || p.y < 0 || p.x < 0.1 || p.x > 0.9) {
          p.life = 0;
          p.x = 0.25 + Math.random() * 0.5;
          p.y = 0.5 + Math.random() * 0.4;
          p.vy = -0.00008 - Math.random() * 0.00015;
          p.vx = (Math.random() - 0.5) * 0.00025;
        }
        const alpha = Math.sin(p.life * Math.PI) * 0.5;
        const col = p.color === 'cyan' ? '80,200,220' : '140,95,220';
        ctx.beginPath();
        ctx.arc(p.x * W, p.y * H, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${col},${alpha})`;
        ctx.fill();
      });

      // The large imperfect arc — gravitational field ring
      // Centered on the canvas gravity well, slightly left
      const arcCx = W * 0.46;
      const arcCy = H * 0.5;
      const arcOpacity = 0.13 + breathe * 0.06;

      ctx.save();
      ctx.translate(arcCx, arcCy);
      ctx.rotate(arcAngle);

      // Primary arc — broken, imperfect
      ctx.beginPath();
      ctx.arc(0, 0, arcR, 0.22, Math.PI * 1.88);
      ctx.strokeStyle = `rgba(115,88,195,${arcOpacity})`;
      ctx.lineWidth = 0.9;
      ctx.stroke();

      // Secondary inner echo — offset slightly (wabi sabi asymmetry)
      ctx.beginPath();
      ctx.arc(7, 5, arcR * 0.84, 0.75, Math.PI * 2.2);
      ctx.strokeStyle = `rgba(60,160,185,${arcOpacity * 0.42})`;
      ctx.lineWidth = 0.55;
      ctx.stroke();

      // Tertiary faint outer suggestion
      ctx.beginPath();
      ctx.arc(-4, -3, arcR * 1.08, 1.5, Math.PI * 2.8);
      ctx.strokeStyle = `rgba(90,60,150,${arcOpacity * 0.22})`;
      ctx.lineWidth = 0.4;
      ctx.stroke();

      ctx.restore();

      // Gravity well — the subtle glowing center point
      const gwR = Math.min(W, H) * 0.055;
      const gwGrad = ctx.createRadialGradient(arcCx, arcCy, 0, arcCx, arcCy, gwR);
      gwGrad.addColorStop(0, `rgba(160,120,255,${0.18 + breathe * 0.1})`);
      gwGrad.addColorStop(0.35, `rgba(100,70,200,${0.08 + breathe * 0.04})`);
      gwGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = gwGrad;
      ctx.beginPath();
      ctx.arc(arcCx, arcCy, gwR, 0, Math.PI * 2);
      ctx.fill();

      // Tiny gravity well dot
      ctx.beginPath();
      ctx.arc(arcCx, arcCy, 2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(200,160,255,${0.35 + breathe * 0.2})`;
      ctx.fill();

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
}

interface PortalCardProps {
  symbol: string;
  title: string;
  description: string;
  accentColor: string;
  accentRgb: string;
  onClick: () => void;
}

function PortalCard({ symbol, title, description, accentColor, accentRgb, onClick }: PortalCardProps) {
  return (
    <button
      onClick={onClick}
      className="group w-full text-left border rounded-sm px-5 py-4 transition-all duration-500 relative overflow-hidden"
      style={{
        borderColor: 'rgba(255,255,255,0.1)',
        background: 'rgba(8,5,22,0.6)',
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget;
        el.style.borderColor = accentColor + '55';
        el.style.background = `rgba(${accentRgb},0.07)`;
        el.style.boxShadow = `0 0 18px rgba(${accentRgb},0.08), inset 0 0 12px rgba(${accentRgb},0.04)`;
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget;
        el.style.borderColor = 'rgba(255,255,255,0.1)';
        el.style.background = 'rgba(8,5,22,0.6)';
        el.style.boxShadow = 'none';
      }}
    >
      {/* Left accent edge — field connection line */}
      <div
        className="absolute left-0 top-0 bottom-0 w-[1px] transition-opacity duration-700 opacity-0 group-hover:opacity-100"
        style={{ background: `linear-gradient(to bottom, transparent, rgba(${accentRgb},0.6), transparent)` }}
      />

      {/* Subtle inner glow — appears on hover */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 rounded-sm"
        style={{ background: `radial-gradient(ellipse at 0% 50%, rgba(${accentRgb},0.06) 0%, transparent 70%)` }}
      />

      <div className="relative flex items-start gap-3">
        <span className="text-sm mt-px flex-shrink-0" style={{ color: accentColor + 'bb' }}>
          {symbol}
        </span>
        <div>
          <div
            className="text-[11px] font-bold tracking-[0.2em] mb-1.5"
            style={{ color: 'rgba(255,255,255,0.85)' }}
          >
            {title.toUpperCase()}
          </div>
          <div className="text-[10px] leading-relaxed" style={{ color: 'rgba(255,255,255,0.35)' }}>
            {description}
          </div>
        </div>
      </div>
    </button>
  );
}

export function VTPGateway() {
  const { setView } = useGameStore();

  return (
    <div className="relative w-full h-full overflow-hidden" style={{ background: '#060410' }}>
      <QuantumFieldBackground />

      {/* Asymmetric layout — title left, portal cards right */}
      <div className="absolute inset-0 flex items-center z-10" style={{ paddingLeft: '7vw', paddingRight: '7vw' }}>
        <div className="w-full flex items-center justify-between" style={{ gap: '4vw' }}>

          {/* Left: Brand identity */}
          <motion.div
            className="flex-shrink-0"
            style={{ maxWidth: '42vw' }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div
              className="mb-8 font-bold"
              style={{ fontSize: '8px', letterSpacing: '0.55em', color: 'rgba(175,155,90,0.42)' }}
            >
              BLACK SWAN TRAPPER
            </div>

            <h1
              className="font-black leading-[1.06] mb-7"
              style={{
                fontSize: 'clamp(2rem, 3.8vw, 3.4rem)',
                letterSpacing: '0.06em',
                color: 'rgba(255,255,255,0.91)',
              }}
            >
              VOLATILITY<br />
              {/* "TRANSMISSION" has a very subtle mist glow — alive, not heavy */}
              <span
                style={{
                  color: 'rgba(128,92,200,0.90)',
                  textShadow: '0 0 40px rgba(110,70,200,0.28), 0 0 80px rgba(90,50,180,0.12)',
                }}
              >
                TRANSMISSION
              </span><br />
              PROTOCOL
            </h1>

            <p style={{ fontSize: '10px', letterSpacing: '0.1em', lineHeight: '1.9', color: 'rgba(255,255,255,0.25)' }}>
              Master the Greeks. Balance the Quadrants.<br />
              Transmit Equilibrium.
            </p>

            <div className="mt-14" style={{ fontSize: '8px', letterSpacing: '0.42em', color: 'rgba(255,255,255,0.1)' }}>
              VTP v0.9.7 BETA
            </div>
          </motion.div>

          {/* Right: Three portal cards */}
          <motion.div
            className="flex flex-col flex-shrink-0"
            style={{ width: 'clamp(230px, 28vw, 310px)', gap: '10px' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 0.4, ease: 'easeOut' }}
          >
            <PortalCard
              symbol="◈"
              title="Enter Control Center"
              description="Monitor volatility, Greeks, quadrants, and protocol status."
              accentColor="#9b6de0"
              accentRgb="155,109,224"
              onClick={() => setView('control-center')}
            />
            <PortalCard
              symbol="◯"
              title="Enter Still Water Basin"
              description="Enter the first training realm and begin calibration."
              accentColor="#4ab8c8"
              accentRgb="74,184,200"
              onClick={() => setView('still-water-basin')}
            />
            <PortalCard
              symbol="⟳"
              title="View Protocol States"
              description="Study the five elemental states and terrain logic."
              accentColor="#b89a40"
              accentRgb="184,154,64"
              onClick={() => setView('protocol-states')}
            />
          </motion.div>

        </div>
      </div>

      {/* Bottom mantra — barely visible */}
      <div
        className="absolute bottom-6 inset-x-0 text-center z-10"
        style={{ fontSize: '8px', letterSpacing: '0.42em', color: 'rgba(255,255,255,0.09)' }}
      >
        GAME FIRST &nbsp;·&nbsp; MOCK FIRST &nbsp;·&nbsp; BEHAVIOR FIRST
      </div>
    </div>
  );
}
