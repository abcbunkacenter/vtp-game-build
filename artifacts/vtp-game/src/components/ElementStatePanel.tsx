import { VTP_ELEMENTS, VTPElement } from '../engine/mockMarketState';
import { useGameStore } from '../engine/vtpGameStore';

export function ElementStatePanel() {
  const { currentElement, setElement } = useGameStore();

  const colorMap: Record<VTPElement, string> = {
    'Still Water': 'text-cyan-400 border-cyan-400/40',
    'Rising Wind': 'text-emerald-400 border-emerald-400/40',
    'Split Tide': 'text-purple-400 border-purple-400/40',
    'Unity Storm': 'text-orange-400 border-orange-400/40',
    'Apex Void': 'text-rose-400 border-rose-400/40',
  };

  const glowMap: Record<VTPElement, string> = {
    'Still Water': 'shadow-[0_0_12px_rgba(0,191,255,0.5)]',
    'Rising Wind': 'shadow-[0_0_12px_rgba(0,255,136,0.5)]',
    'Split Tide': 'shadow-[0_0_12px_rgba(155,89,255,0.5)]',
    'Unity Storm': 'shadow-[0_0_12px_rgba(255,102,0,0.5)]',
    'Apex Void': 'shadow-[0_0_12px_rgba(255,0,85,0.5)]',
  };

  return (
    <div className="panel-box h-full">
      <div className="panel-header">VTP ELEMENTAL STATES</div>
      <div className="space-y-1.5 mt-2">
        {VTP_ELEMENTS.map(({ element, symbol, tagline }) => {
          const isActive = element === currentElement;
          return (
            <button
              key={element}
              onClick={() => setElement(element)}
              className={`w-full text-left px-2.5 py-2 rounded border transition-all duration-300 ${
                isActive
                  ? `border-current bg-white/5 ${colorMap[element]} ${glowMap[element]}`
                  : 'border-white/10 text-white/40 hover:border-white/30 hover:text-white/60'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`text-lg font-bold ${isActive ? '' : 'opacity-60'}`}>{symbol}</span>
                <div>
                  <div className="text-xs font-bold tracking-widest">{element.toUpperCase()}</div>
                  <div className="text-[9px] tracking-wider opacity-60">{tagline}</div>
                </div>
                {isActive && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
