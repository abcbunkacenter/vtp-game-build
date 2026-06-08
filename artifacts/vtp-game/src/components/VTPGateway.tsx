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

    // Very sparse stars — quiet presence only
    const STAR_COUNT = 42;
    const stars = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.3 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
      speed: 0.004 + Math.random() * 0.005,
    }));

    // A few faint field lines — barely there undulation
    const fieldLines = Array.from({ length: 5 }, (_, i) => ({
      y: 0.22 + i * 0.14,
      phase: i * 0.8,
      amplitude: 0.006 + Math.random() * 0.01,
      freq: 0.7 + Math.random() * 0.5,
    }));

    // Single large imperfect arc — the one quantum motif
    let arcAngle = 0;
    let t = 0;

    const draw = () => {
      t += 0.01;
      arcAngle += 0.00018;

      const W = canvas.width;
      const H = canvas.height;
      const arcPulse = Math.sin(t * 0.35) * 0.5 + 0.5;

      // Solid clear background every frame (no trail smear)
      ctx.fillStyle = '#060410';
      ctx.fillRect(0, 0, W, H);

      // Vignette — darkens edges
      const vignette = ctx.createRadialGradient(W * 0.5, H * 0.5, 0, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
      vignette.addColorStop(0, 'transparent');
      vignette.addColorStop(1, 'rgba(2,1,8,0.72)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, W, H);

      // Stars — barely twinkling
      stars.forEach((s) => {
        const alpha = 0.1 + Math.sin(t * s.speed * 8 + s.phase) * 0.07;
        ctx.beginPath();
        ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200,195,230,${alpha})`;
        ctx.fill();
      });

      // Faint undulating field lines
      fieldLines.forEach((line) => {
        const y = line.y * H;
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= W; x += 6) {
          const wave = Math.sin(x * 0.004 * line.freq + t * 0.28 + line.phase) * line.amplitude * H;
          ctx.lineTo(x, y + wave);
        }
        ctx.strokeStyle = `rgba(110,85,170,0.055)`;
        ctx.lineWidth = 0.7;
        ctx.stroke();
      });

      // The one large imperfect arc — gravitational field motif
      // Positioned left-of-center (wabi sabi asymmetry)
      const arcCx = W * 0.44;
      const arcCy = H * 0.5;
      const arcR = Math.min(W, H) * 0.36;
      const arcOpacity = 0.1 + arcPulse * 0.05;

      ctx.save();
      ctx.translate(arcCx, arcCy);
      ctx.rotate(arcAngle);

      // Main arc — not a full circle, slightly open
      ctx.beginPath();
      ctx.arc(0, 0, arcR, 0.25, Math.PI * 1.9);
      ctx.strokeStyle = `rgba(120,95,195,${arcOpacity})`;
      ctx.lineWidth = 0.75;
      ctx.stroke();

      // Inner faint echo
      ctx.beginPath();
      ctx.arc(5, 4, arcR * 0.86, 0.7, Math.PI * 2.15);
      ctx.strokeStyle = `rgba(70,150,180,${arcOpacity * 0.45})`;
      ctx.lineWidth = 0.5;
      ctx.stroke();

      // Subtle gravitational center glow
      const centGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, arcR * 0.32);
      centGrad.addColorStop(0, `rgba(100,75,170,${0.055 + arcPulse * 0.035})`);
      centGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = centGrad;
      ctx.beginPath();
      ctx.arc(0, 0, arcR * 0.32, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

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
  onClick: () => void;
}

function PortalCard({ symbol, title, description, accentColor, onClick }: PortalCardProps) {
  return (
    <button
      onClick={onClick}
      className="group w-full text-left border rounded-sm px-5 py-4 transition-all duration-500 relative overflow-hidden"
      style={{
        borderColor: 'rgba(255,255,255,0.13)',
        background: 'rgba(10,6,26,0.72)',
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget;
        el.style.borderColor = accentColor + '58';
        el.style.background = accentColor + '0d';
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget;
        el.style.borderColor = 'rgba(255,255,255,0.13)';
        el.style.background = 'rgba(10,6,26,0.72)';
      }}
    >
      {/* Left accent edge on hover */}
      <div
        className="absolute left-0 top-0 bottom-0 w-[1px] transition-opacity duration-500 opacity-0 group-hover:opacity-100"
        style={{ background: `linear-gradient(to bottom, transparent, ${accentColor}77, transparent)` }}
      />

      <div className="flex items-start gap-3">
        <span className="text-sm mt-px flex-shrink-0" style={{ color: accentColor + 'cc' }}>
          {symbol}
        </span>
        <div>
          <div className="text-[11px] font-bold tracking-[0.2em] mb-1.5" style={{ color: 'rgba(255,255,255,0.84)' }}>
            {title.toUpperCase()}
          </div>
          <div className="text-[10px] leading-relaxed" style={{ color: 'rgba(255,255,255,0.38)' }}>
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

      {/* Asymmetric layout — left: identity, right: portal cards */}
      <div className="absolute inset-0 flex items-center z-10" style={{ paddingLeft: '7vw', paddingRight: '7vw' }}>
        <div className="w-full flex items-center justify-between" style={{ gap: '4vw' }}>

          {/* Left column: brand + title */}
          <motion.div
            className="flex-shrink-0"
            style={{ maxWidth: '44vw' }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div
              className="mb-8 font-bold"
              style={{
                fontSize: '8px',
                letterSpacing: '0.55em',
                color: 'rgba(175,155,90,0.42)',
              }}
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
              <span style={{ color: 'rgba(128,92,200,0.88)' }}>TRANSMISSION</span><br />
              PROTOCOL
            </h1>

            <p style={{ fontSize: '10px', letterSpacing: '0.1em', lineHeight: '1.9', color: 'rgba(255,255,255,0.26)' }}>
              Master the Greeks. Balance the Quadrants.<br />
              Transmit Equilibrium.
            </p>

            <div
              className="mt-14"
              style={{ fontSize: '8px', letterSpacing: '0.42em', color: 'rgba(255,255,255,0.1)' }}
            >
              VTP v0.9.7 BETA
            </div>
          </motion.div>

          {/* Right column: three portal cards */}
          <motion.div
            className="flex flex-col flex-shrink-0"
            style={{ width: 'clamp(230px, 28vw, 310px)', gap: '10px' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.0, delay: 0.3, ease: 'easeOut' }}
          >
            <PortalCard
              symbol="◈"
              title="Enter Control Center"
              description="Monitor volatility, Greeks, quadrants, and protocol status."
              accentColor="#9b6de0"
              onClick={() => setView('control-center')}
            />
            <PortalCard
              symbol="◯"
              title="Enter Still Water Basin"
              description="Enter the first training realm and begin calibration."
              accentColor="#4ab8c8"
              onClick={() => setView('still-water-basin')}
            />
            <PortalCard
              symbol="⟳"
              title="View Protocol States"
              description="Study the five elemental states and terrain logic."
              accentColor="#b89a40"
              onClick={() => setView('protocol-states')}
            />
          </motion.div>

        </div>
      </div>

      {/* Bottom — barely legible mantra */}
      <div
        className="absolute bottom-6 inset-x-0 text-center z-10"
        style={{ fontSize: '8px', letterSpacing: '0.42em', color: 'rgba(255,255,255,0.09)' }}
      >
        GAME FIRST &nbsp;·&nbsp; MOCK FIRST &nbsp;·&nbsp; BEHAVIOR FIRST
      </div>
    </div>
  );
}
