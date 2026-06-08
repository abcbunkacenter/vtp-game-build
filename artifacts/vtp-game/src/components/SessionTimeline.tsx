import { useGameStore } from '../engine/vtpGameStore';

const cityIcons: Record<string, string> = {
  'Tokyo': '🗼',
  'London': '🕰',
  'New York': '🗽',
};

export function SessionTimeline() {
  const { sessions } = useGameStore();

  return (
    <div className="panel-box">
      <div className="panel-header">GLOBAL VOLATILITY MONITOR // SESSION TIMELINE</div>
      <div className="mt-2 grid grid-cols-3 gap-3">
        {sessions.map((session) => (
          <div
            key={session.city}
            className="flex flex-col items-center text-center border border-white/10 rounded px-2 py-2 hover:border-white/30 transition-colors"
          >
            <div className="text-2xl mb-1">{cityIcons[session.city] || '🌐'}</div>
            <div className="text-xs font-bold tracking-widest text-white/90">{session.city.toUpperCase()}</div>
            <div className="text-lg font-bold text-cyan-300 leading-none mt-0.5">{session.time}</div>
            <div className="text-[9px] text-white/40 tracking-widest">{session.timezone}</div>
            <div className="mt-1.5 space-y-0.5 w-full">
              <div className="text-[8px] text-white/40 tracking-wide">
                MARKET: <span className="text-emerald-400">{session.marketStatus}</span>
              </div>
              <div className="text-[8px] text-white/40 tracking-wide">
                VOLATILITY: <span className="text-yellow-400">{session.volatilityLevel}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
