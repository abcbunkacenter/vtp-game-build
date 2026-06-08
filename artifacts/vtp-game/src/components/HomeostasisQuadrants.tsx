import { useGameStore } from '../engine/vtpGameStore';

const quadrantPositions = [
  { name: 'Physical', pos: 'top-0 left-1/2 -translate-x-1/2 -translate-y-1/2' },
  { name: 'Emotional', pos: 'top-1/2 right-0 translate-x-1/2 -translate-y-1/2' },
  { name: 'Mental', pos: 'bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2' },
  { name: 'Spiritual', pos: 'top-1/2 left-0 -translate-x-1/2 -translate-y-1/2' },
];

const statusColors: Record<string, string> = {
  OPTIMAL: 'text-emerald-400',
  STRAINED: 'text-yellow-400',
  CRITICAL: 'text-rose-400',
};

export function HomeostasisQuadrants() {
  const { homeostasis, elementColor } = useGameStore();

  const byName = Object.fromEntries(homeostasis.map((q) => [q.name, q]));

  return (
    <>
      {quadrantPositions.map(({ name, pos }) => {
        const q = byName[name];
        return (
          <div key={name} className={`absolute ${pos}`} style={{ zIndex: 25 }}>
            <div
              className="w-16 h-16 rounded-full border-2 flex flex-col items-center justify-center"
              style={{
                borderColor: elementColor + 'aa',
                background: 'rgba(0,0,0,0.7)',
                boxShadow: `0 0 18px ${elementColor}44`,
              }}
            >
              <div className="text-white text-[9px] font-bold tracking-widest">{name.toUpperCase()}</div>
              <div className={`text-xs font-bold mt-0.5 ${statusColors[q?.status ?? 'OPTIMAL']}`}>
                {q?.level ?? 0}%
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}
