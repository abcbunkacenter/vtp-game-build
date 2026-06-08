import { useGameStore } from '../engine/vtpGameStore';
import { VolatilityMetric } from '../engine/mockMarketState';

const statusColors: Record<string, string> = {
  ELEVATED: '#f59e0b',
  HIGH: '#ef4444',
  VOLATILE: '#f97316',
  WEAK: '#6b7280',
  STRONG: '#10b981',
  BIO: '#8b5cf6',
  STABLE: '#06b6d4',
};

function MiniChart({ trend, color }: { trend: number[]; color: string }) {
  const min = Math.min(...trend);
  const max = Math.max(...trend);
  const range = max - min || 1;
  const w = 40;
  const h = 16;
  const pts = trend.map((v, i) => {
    const x = (i / (trend.length - 1)) * w;
    const y = h - ((v - min) / range) * h;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg width={w} height={h} className="overflow-visible">
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function VolatilityTile({ metric }: { metric: VolatilityMetric }) {
  const color = statusColors[metric.status] ?? '#ffffff';

  return (
    <div className="border border-white/10 rounded p-1.5 hover:border-white/30 transition-colors bg-black/20">
      <div className="flex items-start justify-between mb-1">
        <span className="text-[10px] font-bold tracking-widest text-white/80">{metric.symbol}</span>
        <MiniChart trend={metric.trend} color={color} />
      </div>
      <div className="text-sm font-bold text-white leading-none">{metric.value.toFixed(2)}</div>
      <div className="text-[8px] font-bold tracking-widest mt-0.5" style={{ color }}>
        {metric.status}
      </div>
    </div>
  );
}

export function VolatilityDashboard() {
  const { volatilityDashboard } = useGameStore();

  return (
    <div className="panel-box h-full">
      <div className="panel-header">MARKET VOLATILITY DASHBOARD</div>
      <div className="grid grid-cols-3 gap-1.5 mt-2">
        {volatilityDashboard.map((m) => (
          <VolatilityTile key={m.symbol} metric={m} />
        ))}
      </div>
    </div>
  );
}
