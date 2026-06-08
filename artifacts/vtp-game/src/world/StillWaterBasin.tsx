import { useEffect, useRef } from 'react';
import { useGameStore } from '../engine/vtpGameStore';

function CSSBasinBackground({ color }: { color: string }) {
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

    const PARTICLES = 80;
    const particles = Array.from({ length: PARTICLES }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.8 + Math.random() * 2,
      vx: (Math.random() - 0.5) * 0.15,
      vy: -0.05 - Math.random() * 0.1,
      life: Math.random(),
      lifeSpeed: 0.001 + Math.random() * 0.002,
    }));

    const rings = [
      { relR: 0.12, speed: 0.0008, angle: 0 },
      { relR: 0.2, speed: -0.0006, angle: 1 },
      { relR: 0.3, speed: 0.0004, angle: 2 },
      { relR: 0.4, speed: -0.0003, angle: 3 },
    ];

    let t = 0;

    const draw = () => {
      t++;
      const W = canvas.width;
      const H = canvas.height;
      const cx = W / 2;
      const cy = H * 0.45;
      const minDim = Math.min(W, H);

      // Dark fade trail
      ctx.fillStyle = 'rgba(3, 2, 8, 0.22)';
      ctx.fillRect(0, 0, W, H);

      // "Floor" reflection — a dark gradient at the bottom
      const floorGrad = ctx.createLinearGradient(0, H * 0.6, 0, H);
      floorGrad.addColorStop(0, 'transparent');
      floorGrad.addColorStop(1, color + '12');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, H * 0.6, W, H * 0.4);

      // Water ripples (horizontal lines)
      for (let i = 0; i < 8; i++) {
        const y = H * 0.62 + i * (H * 0.05) + Math.sin(t * 0.02 + i) * 3;
        const lineGrad = ctx.createLinearGradient(0, y, W, y);
        lineGrad.addColorStop(0, 'transparent');
        lineGrad.addColorStop(0.3, color + '18');
        lineGrad.addColorStop(0.5, color + '30');
        lineGrad.addColorStop(0.7, color + '18');
        lineGrad.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      // Stars
      if (t % 3 === 0 && Math.random() < 0.3) {
        const sx = Math.random() * W;
        const sy = Math.random() * H * 0.5;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.random() * 1.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${0.2 + Math.random() * 0.5})`;
        ctx.fill();
      }

      // Atmospheric glow
      const atmoGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, minDim * 0.5);
      atmoGrad.addColorStop(0, color + '18');
      atmoGrad.addColorStop(0.5, color + '06');
      atmoGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = atmoGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, minDim * 0.5, 0, Math.PI * 2);
      ctx.fill();

      // Glowing rings
      rings.forEach((ring) => {
        ring.angle += ring.speed;
        const radius = ring.relR * minDim;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ring.angle);
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.strokeStyle = color + '44';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      });

      // Swan silhouette (CSS 2D approximation)
      const swanY = cy + Math.sin(t * 0.025) * 6;
      const swanPulse = 0.9 + Math.sin(t * 0.04) * 0.1;

      // Body
      ctx.save();
      ctx.translate(cx, swanY);
      ctx.scale(swanPulse, swanPulse);
      const bodyGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, minDim * 0.055);
      bodyGrad.addColorStop(0, color + 'dd');
      bodyGrad.addColorStop(0.5, color + '55');
      bodyGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(0, 0, minDim * 0.055, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, minDim * 0.032, 0, Math.PI * 2);
      ctx.fillStyle = '#040210';
      ctx.fill();
      ctx.strokeStyle = color + 'cc';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Neck curve
      const neckX = minDim * 0.018;
      const neckTopY = -minDim * 0.06 + Math.sin(t * 0.02) * 3;
      ctx.beginPath();
      ctx.moveTo(0, -minDim * 0.032);
      ctx.quadraticCurveTo(neckX, neckTopY - minDim * 0.02, neckX * 0.7, neckTopY);
      ctx.strokeStyle = '#040210';
      ctx.lineWidth = minDim * 0.016;
      ctx.stroke();
      ctx.strokeStyle = color + '88';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Head
      ctx.beginPath();
      ctx.arc(neckX * 0.7, neckTopY, minDim * 0.016, 0, Math.PI * 2);
      ctx.fillStyle = '#040210';
      ctx.fill();
      ctx.strokeStyle = color + 'aa';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // Swan reflection (mirrored, faded)
      ctx.save();
      ctx.translate(cx, H * 0.62 + (H * 0.62 - swanY) * 0.5);
      ctx.scale(swanPulse * 0.7, -swanPulse * 0.3);
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.arc(0, 0, minDim * 0.032, 0, Math.PI * 2);
      ctx.fillStyle = color + '55';
      ctx.fill();
      ctx.restore();

      // Mist layer
      const mistGrad = ctx.createLinearGradient(0, H * 0.55, 0, H * 0.7);
      mistGrad.addColorStop(0, 'transparent');
      mistGrad.addColorStop(0.5, color + '08');
      mistGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = mistGrad;
      ctx.fillRect(0, H * 0.55, W, H * 0.15);

      // Particles
      particles.forEach((p) => {
        p.x += p.vx / W;
        p.y += p.vy / H;
        p.life += p.lifeSpeed;
        if (p.life > 1 || p.x < 0 || p.x > 1 || p.y < 0) {
          p.life = 0;
          p.x = Math.random();
          p.y = 0.3 + Math.random() * 0.5;
        }
        const alpha = Math.sin(p.life * Math.PI) * 0.6;
        ctx.beginPath();
        ctx.arc(p.x * W, p.y * H, p.r, 0, Math.PI * 2);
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

export function StillWaterBasin() {
  const { setView, elementColor } = useGameStore();

  return (
    <div className="relative w-full h-full">
      <CSSBasinBackground color={elementColor} />

      <div className="absolute top-4 left-1/2 -translate-x-1/2 text-center pointer-events-none z-10">
        <div className="text-xs font-bold tracking-[0.3em] text-white/50">◯ STILL WATER BASIN</div>
        <div className="text-[9px] text-white/30 tracking-widest mt-0.5">
          FIRST REALM — OBSERVE CALM BEFORE STRUCTURE
        </div>
      </div>

      {/* Basin info panels */}
      <div className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-52 space-y-2">
        <div className="panel-box">
          <div className="panel-header">REALM STATUS</div>
          <div className="mt-2 space-y-1.5">
            {[
              { label: 'Compression', val: 'CALM' },
              { label: 'Volatility', val: 'LOW' },
              { label: 'Shadow Flow', val: 'DORMANT' },
              { label: 'Training Mode', val: 'ACTIVE' },
            ].map(({ label, val }) => (
              <div key={label} className="flex justify-between items-center">
                <span className="text-[9px] text-white/40 tracking-wider">{label}:</span>
                <span className="text-[9px] font-bold text-cyan-400 tracking-widest">{val}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="panel-box">
          <div className="panel-header">LEARNING OBJECTIVE</div>
          <p className="text-[9px] text-white/50 mt-2 leading-relaxed">
            Observe calm compression before entering any options structure. Click glowing nodes to reveal VTP concepts.
          </p>
        </div>
      </div>

      {/* Right panel */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-52">
        <div className="panel-box">
          <div className="panel-header">AVAILABLE ACTIONS</div>
          <div className="mt-2 space-y-1.5">
            {[
              '◯ Observe Water Surface',
              '◈ Inspect Calm Node',
              '◒ Study Compression',
              '⟳ Await Rising Wind',
            ].map((action) => (
              <div key={action} className="text-[9px] text-white/40 hover:text-white/70 cursor-pointer transition-colors py-0.5">
                {action}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3 z-10">
        <button onClick={() => setView('gateway')} className="btn-ghost text-xs">
          ← Back to Gateway
        </button>
        <button onClick={() => setView('control-center')} className="btn-ghost text-xs">
          ◈ Control Center
        </button>
      </div>
    </div>
  );
}
