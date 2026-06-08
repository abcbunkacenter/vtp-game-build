import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../engine/vtpGameStore';
import { ElementStatePanel } from './ElementStatePanel';
import { GreekChannelRing } from './GreekChannelPanel';
import { HomeostasisQuadrants } from './HomeostasisQuadrants';
import { VolatilityDashboard } from './VolatilityTile';
import { ProtocolStatusPanel } from './ProtocolStatusPanel';
import { SessionTimeline } from './SessionTimeline';

function CSSControlBackground({ color }: { color: string }) {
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

    const rings = [
      { relR: 0.08, speed: 0.001, angle: 0, opacity: 0.5 },
      { relR: 0.14, speed: -0.0007, angle: 1, opacity: 0.35 },
      { relR: 0.2, speed: 0.0005, angle: 2, opacity: 0.25 },
      { relR: 0.28, speed: -0.0003, angle: 3, opacity: 0.15 },
    ];

    const STARS = 120;
    const stars = Array.from({ length: STARS }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.2,
      twinkle: Math.random() * Math.PI * 2,
    }));

    let t = 0;

    const draw = () => {
      t++;
      const W = canvas.width;
      const H = canvas.height;
      const cx = W / 2;
      const cy = H / 2;
      const minDim = Math.min(W, H);

      ctx.fillStyle = 'rgba(3, 2, 8, 0.3)';
      ctx.fillRect(0, 0, W, H);

      // Stars
      stars.forEach((s) => {
        s.twinkle += 0.02;
        const alpha = 0.2 + Math.sin(s.twinkle) * 0.15;
        ctx.beginPath();
        ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        ctx.fill();
      });

      // Grid lines (subtle HUD feel)
      ctx.strokeStyle = color + '08';
      ctx.lineWidth = 0.5;
      const gridStep = 40;
      for (let x = 0; x < W; x += gridStep) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y < H; y += gridStep) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      // Central glow
      const centGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, minDim * 0.3);
      centGrad.addColorStop(0, color + '18');
      centGrad.addColorStop(0.6, color + '06');
      centGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = centGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, minDim * 0.3, 0, Math.PI * 2);
      ctx.fill();

      // Rings
      rings.forEach((ring) => {
        ring.angle += ring.speed;
        const radius = ring.relR * minDim;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ring.angle);
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.strokeStyle = color + Math.round(ring.opacity * 255).toString(16).padStart(2, '0');
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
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

export function VTPControlCenter() {
  const { currentElement, elementColor, setView, shadowLanternActive, toggleShadowLantern } = useGameStore();
  const [showShadowInfo, setShowShadowInfo] = useState(false);

  const handleShadowLantern = () => {
    toggleShadowLantern();
    setShowShadowInfo(true);
    setTimeout(() => setShowShadowInfo(false), 5000);
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#030208]">
      {/* Canvas background */}
      <div className="absolute inset-0">
        <CSSControlBackground color={elementColor} />
      </div>

      {/* Top HUD Bar */}
      <div className="absolute top-0 inset-x-0 z-50 flex items-center justify-between px-4 py-2 border-b border-white/10 bg-black/60 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="text-[9px] font-bold tracking-[0.3em] text-yellow-400/80">✦ VTP</div>
          <div>
            <div className="text-[10px] font-bold tracking-[0.25em] text-white/90">VOLATILITY TRANSMISSION PROTOCOL</div>
            <div className="text-[8px] text-white/40 tracking-widest">MASTER THE GREEKS, BALANCE THE QUADRANTS, TRANSMIT EQUILIBRIUM.</div>
          </div>
        </div>
        <div className="text-center">
          <div className="text-[8px] text-white/40 tracking-widest">CURRENT STATE:</div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: elementColor }} />
            <span className="text-xs font-bold tracking-widest" style={{ color: elementColor }}>
              {currentElement.toUpperCase()}
            </span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[9px] text-white/40">VTP v0.9.7 BETA</div>
          <div className="text-[9px] text-white/40">USER: TRANSMITTER // LEVEL: 7</div>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="absolute inset-0 pt-[44px] pb-[128px] z-10 grid grid-cols-[220px_1fr_220px] gap-0">
        {/* Left Column */}
        <div className="p-2 flex flex-col gap-2 overflow-y-auto scrollbar-none">
          <ElementStatePanel />
          <ProtocolStatusPanel />
        </div>

        {/* Center — Mandala + Quadrants + Greeks */}
        <div className="relative flex flex-col items-center justify-center">
          <div className="relative w-[330px] h-[330px]">
            {/* CSS animated rings */}
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="absolute rounded-full border"
                style={{
                  inset: `${i * 22}px`,
                  borderColor: elementColor + ['55', '40', '30', '22'][i],
                  animation: `spin ${[25, 20, 15, 12][i]}s linear infinite ${i % 2 === 1 ? 'reverse' : ''}`,
                }}
              />
            ))}

            {/* Greek Channels at fixed corners */}
            <GreekChannelRing />

            {/* Homeostasis Quadrants */}
            <HomeostasisQuadrants />

            {/* Black Swan center */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div
                className="w-24 h-24 rounded-full flex items-center justify-center"
                style={{
                  background: `radial-gradient(circle, ${elementColor}28 0%, transparent 70%)`,
                  boxShadow: `0 0 35px ${elementColor}44, inset 0 0 18px ${elementColor}22`,
                }}
              >
                <div className="text-center">
                  <div className="text-3xl font-black" style={{ color: elementColor, textShadow: `0 0 20px ${elementColor}` }}>
                    ♦
                  </div>
                  <div className="text-[7px] font-bold tracking-widest text-white/40 mt-0.5">BLACK SWAN</div>
                </div>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2 mt-3 flex-wrap justify-center">
            <button
              onClick={handleShadowLantern}
              className="btn-primary text-xs"
              style={{ borderColor: elementColor + '66', color: elementColor }}
            >
              {shadowLanternActive ? '◆ SHADOW LANTERN: ON' : '◇ SHADOW LANTERN'}
            </button>
            <button onClick={() => setView('still-water-basin')} className="btn-ghost text-xs">
              ◯ STILL WATER BASIN
            </button>
            <button onClick={() => setView('protocol-states')} className="btn-ghost text-xs">
              ⟳ PROTOCOL STATES
            </button>
          </div>

          {/* Shadow lantern info overlay */}
          {showShadowInfo && (
            <div
              className="absolute bottom-16 left-1/2 -translate-x-1/2 w-72 p-3 rounded border text-center animate-fade-in z-50"
              style={{ borderColor: elementColor + '66', background: '#0a0820ee' }}
            >
              <div className="text-[10px] font-bold tracking-widest mb-1" style={{ color: elementColor }}>
                ◆ SHADOW FLOW ANALYSIS
              </div>
              <div className="text-[10px] text-white/70 leading-relaxed">
                In <strong className="text-white/90">Split Tide</strong> terrain, short-Gamma trades are restricted.
                Hidden flow detected in Gamma Channel. Theta Net engaged to preserve timeline integrity.
                Maintain discipline — observe before acting.
              </div>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="p-2 flex flex-col gap-2 overflow-y-auto scrollbar-none">
          <VolatilityDashboard />
        </div>
      </div>

      {/* Bottom — Session Timeline */}
      <div className="absolute bottom-0 inset-x-0 z-20 px-2 pb-2 bg-black/60 backdrop-blur-sm border-t border-white/10">
        <SessionTimeline />
      </div>
    </div>
  );
}
