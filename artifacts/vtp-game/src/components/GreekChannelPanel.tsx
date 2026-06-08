import { useGameStore } from '../engine/vtpGameStore';

const statusColors: Record<string, string> = {
  BALANCED: 'text-cyan-400',
  ELEVATED: 'text-yellow-400',
  RESTRICTED: 'text-rose-400',
  SPIKING: 'text-orange-400',
};

const positionMap: Record<string, string> = {
  'Delta': 'absolute top-1/3 left-0 -translate-x-1/2 -translate-y-1/2',
  'Gamma': 'absolute top-1/3 right-0 translate-x-1/2 -translate-y-1/2',
  'Theta': 'absolute bottom-1/4 left-1/4',
  'Vega': 'absolute bottom-1/4 right-1/4',
};

export function GreekChannelRing() {
  const { greeks, elementColor } = useGameStore();

  return (
    <>
      {greeks.map((greek) => (
        <div
          key={greek.name}
          className={`absolute flex flex-col items-center ${positionMap[greek.name]}`}
          style={{ zIndex: 20 }}
        >
          <div
            className="w-11 h-11 rounded-full border flex items-center justify-center text-lg font-bold"
            style={{
              borderColor: elementColor + '88',
              color: elementColor,
              boxShadow: `0 0 14px ${elementColor}66`,
              background: 'rgba(0,0,0,0.6)',
            }}
          >
            {greek.symbol}
          </div>
          <div className="text-center mt-1">
            <div className="text-[9px] font-bold tracking-widest text-white/70">{greek.name.toUpperCase()}</div>
            <div className="text-[8px] tracking-wider text-white/40">{greek.channel}</div>
            <div className={`text-[9px] font-bold tracking-widest ${statusColors[greek.status]}`}>
              {greek.status}
            </div>
          </div>
        </div>
      ))}
    </>
  );
}
