import { useEffect, useRef } from 'react';
import { useGameStore } from '../engine/vtpGameStore';
import { motion } from 'framer-motion';

function CSSGatewayBackground({ color }: { color: string }) {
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

    // Particles
    const PARTICLES = 100;
    const particles = Array.from({ length: PARTICLES }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 0.5 + Math.random() * 1.5,
      vx: (Math.random() - 0.5) * 0.3,
      vy: -0.1 - Math.random() * 0.2,
      life: Math.random(),
      lifeSpeed: 0.002 + Math.random() * 0.003,
    }));

    // Rings
    const rings = [
      { r: 0.18, speed: 0.0015, phase: 0, opacity: 0.6 },
      { r: 0.28, speed: -0.001, phase: 1, opacity: 0.4 },
      { r: 0.38, speed: 0.0008, phase: 2, opacity: 0.3 },
      { r: 0.48, speed: -0.0005, phase: 3, opacity: 0.2 },
    ];
    const ringAngles = rings.map(r => r.phase);

    let t = 0;

    const draw = () => {
      t += 1;
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const minDim = Math.min(canvas.width, canvas.height);

      ctx.fillStyle = 'rgba(3, 2, 8, 0.18)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Stars
      if (t % 4 === 0) {
        const sx = Math.random() * canvas.width;
        const sy = Math.random() * canvas.height;
        const sr = Math.random() * 1.2;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${0.3 + Math.random() * 0.5})`;
        ctx.fill();
      }

      // Central radial glow
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, minDim * 0.4);
      grad.addColorStop(0, color + '22');
      grad.addColorStop(0.4, color + '08');
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, minDim * 0.4, 0, Math.PI * 2);
      ctx.fill();

      // Rings
      rings.forEach((ring, i) => {
        ringAngles[i] += ring.speed;
        const radius = ring.r * minDim;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ringAngles[i]);
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.strokeStyle = color + Math.round(ring.opacity * 255).toString(16).padStart(2, '0');
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Tick marks on ring
        for (let j = 0; j < 12; j++) {
          const angle = (j / 12) * Math.PI * 2;
          const x1 = Math.cos(angle) * (radius - 4);
          const y1 = Math.sin(angle) * (radius - 4);
          const x2 = Math.cos(angle) * (radius + 4);
          const y2 = Math.sin(angle) * (radius + 4);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.strokeStyle = color + '55';
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
        ctx.restore();
      });

      // Swan body (center)
      const swanPulse = 0.92 + Math.sin(t * 0.03) * 0.08;
      const swanR = minDim * 0.06 * swanPulse;
      const swanGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, swanR * 2);
      swanGrad.addColorStop(0, color + 'cc');
      swanGrad.addColorStop(0.4, color + '55');
      swanGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = swanGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, swanR * 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, swanR, 0, Math.PI * 2);
      ctx.fillStyle = '#06020f';
      ctx.fill();
      ctx.strokeStyle = color + 'cc';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Particles
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life += p.lifeSpeed;
        if (p.life > 1) {
          p.life = 0;
          p.x = cx + (Math.random() - 0.5) * minDim * 0.8;
          p.y = cy + (Math.random() - 0.5) * minDim * 0.8;
        }
        const alpha = Math.sin(p.life * Math.PI) * 0.7;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = color + Math.round(alpha * 255).toString(16).padStart(2, '0');
        ctx.fill();
      });

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [color]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ background: '#030208' }}
    />
  );
}

export function VTPGateway() {
  const { setView, elementColor } = useGameStore();

  return (
    <div className="relative w-full h-full">
      <CSSGatewayBackground color={elementColor} />

      {/* Overlay content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          className="text-center"
        >
          <div className="text-[9px] font-bold tracking-[0.5em] text-yellow-400/60 mb-3">
            ✦ BLACK SWAN TRAPPER ✦
          </div>
          <h1 className="text-3xl md:text-5xl font-black tracking-[0.15em] text-white leading-none">
            VOLATILITY
          </h1>
          <h1 className="text-3xl md:text-5xl font-black tracking-[0.15em] leading-none" style={{ color: elementColor }}>
            TRANSMISSION
          </h1>
          <h1 className="text-3xl md:text-5xl font-black tracking-[0.15em] text-white leading-none">
            PROTOCOL
          </h1>
          <div className="mt-4 text-[10px] text-white/40 tracking-[0.4em]">
            MASTER THE GREEKS · BALANCE THE QUADRANTS · TRANSMIT EQUILIBRIUM
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.8, ease: 'easeOut' }}
          className="mt-10 flex flex-col items-center gap-3"
        >
          <button
            onClick={() => setView('control-center')}
            className="px-8 py-3 border text-sm font-bold tracking-[0.3em] transition-all duration-300 rounded"
            style={{
              borderColor: elementColor + '88',
              color: elementColor,
              boxShadow: `0 0 20px ${elementColor}33`,
            }}
            onMouseEnter={(e) => {
              (e.target as HTMLElement).style.background = elementColor + '18';
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLElement).style.background = 'transparent';
            }}
          >
            ◈ ENTER CONTROL CENTER
          </button>
          <button
            onClick={() => setView('still-water-basin')}
            className="px-6 py-2 border border-cyan-400/30 text-cyan-400/60 text-xs font-bold tracking-[0.3em] hover:bg-cyan-400/5 hover:border-cyan-400/60 hover:text-cyan-400 transition-all duration-300 rounded"
          >
            ◯ ENTER STILL WATER BASIN
          </button>
          <button
            onClick={() => setView('protocol-states')}
            className="px-6 py-2 border border-white/15 text-white/30 text-xs font-bold tracking-[0.3em] hover:border-white/40 hover:text-white/60 transition-all duration-300 rounded"
          >
            ⟳ VIEW PROTOCOL STATES
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2, delay: 1.5 }}
          className="absolute bottom-8 text-center"
        >
          <div className="text-[8px] text-white/20 tracking-[0.4em]">
            GAME FIRST · MOCK FIRST · STILL WATER BASIN FIRST
          </div>
          <div className="text-[8px] text-white/15 tracking-[0.4em] mt-1">
            BEHAVIOR FIRST · PROFIT LATER
          </div>
        </motion.div>
      </div>
    </div>
  );
}
