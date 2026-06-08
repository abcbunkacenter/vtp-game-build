import { useGameStore } from '../engine/vtpGameStore';

const stateColors: Record<string, string> = {
  ACTIVE: 'text-emerald-400',
  DETECTED: 'text-yellow-400',
  RESTRICTED: 'text-rose-400',
  LOCKED: 'text-orange-400',
  PRESERVE: 'text-cyan-400',
};

const stateIcons: Record<string, string> = {
  ACTIVE: '●',
  DETECTED: '◆',
  RESTRICTED: '⊗',
  LOCKED: '⊘',
  PRESERVE: '◈',
};

export function ProtocolStatusPanel() {
  const { protocolStatus, systemIntegrity, transmissionLog } = useGameStore();

  return (
    <div className="space-y-3">
      <div className="panel-box">
        <div className="panel-header">PROTOCOL STATUS</div>
        <div className="space-y-1.5 mt-2">
          {protocolStatus.map((p) => (
            <div key={p.name} className="flex items-center justify-between px-1">
              <span className="text-white/60 text-[10px] tracking-wider">{p.name}:</span>
              <div className="flex items-center gap-1.5">
                <span className={`text-[9px] ${stateColors[p.state]}`}>{stateIcons[p.state]}</span>
                <span className={`text-[10px] font-bold tracking-widest ${stateColors[p.state]}`}>
                  {p.state}
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2 pt-2 border-t border-white/10 flex justify-between items-center">
          <span className="text-[9px] text-white/40 tracking-widest">SYSTEM INTEGRITY</span>
          <span className="text-[10px] font-bold text-emerald-400">{systemIntegrity}%</span>
        </div>
      </div>

      <div className="panel-box">
        <div className="panel-header">TRANSMISSION LOG</div>
        <div className="mt-2 space-y-1">
          {transmissionLog.map((log, i) => (
            <div key={i} className="text-[9px] text-white/50 font-mono leading-relaxed">{log}</div>
          ))}
        </div>
        <div className="mt-2 flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[9px] text-emerald-400 tracking-widest">LIVE</span>
        </div>
      </div>
    </div>
  );
}
