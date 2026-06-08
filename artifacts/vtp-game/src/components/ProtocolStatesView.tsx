import { motion } from 'framer-motion';
import { VTP_ELEMENTS, VTPElement } from '../engine/mockMarketState';
import { useGameStore } from '../engine/vtpGameStore';

const elementDetails: Record<VTPElement, { description: string; rules: string[]; color: string }> = {
  'Still Water': {
    color: '#00bfff',
    description: 'Low VIX, low VOLI, calm VVIX, stable breadth. Training and observation allowed.',
    rules: ['Training mode active', 'BPT observation permitted', 'All Greeks stable', 'Full visibility granted'],
  },
  'Rising Wind': {
    color: '#00ff88',
    description: 'Early volatility lift, growing momentum, increasing participation. Scout mode.',
    rules: ['Scout mode active', 'Monitor Delta closely', 'Vega beginning to expand', 'Position sizing: cautious'],
  },
  'Split Tide': {
    color: '#9b59ff',
    description: 'Conflicting signals, elevated VOLI/VIX/VVIX, unstable equilibrium. Short-Gamma restricted.',
    rules: ['Short-Gamma: RESTRICTED', 'Shadow Flow detected', 'Theta Net engaged', 'Size: locked at minimum'],
  },
  'Unity Storm': {
    color: '#ff6600',
    description: 'Synchronized movement, Gamma acceleration, strong participation, storm behavior. Defined risk only.',
    rules: ['Defined risk trades only', 'Gamma Sword: ACTIVE', 'Full-speed commitment forbidden', 'Storm protocols active'],
  },
  'Apex Void': {
    color: '#ff0055',
    description: 'Exhaustion, climax, disorder, reversal danger. Survival mode.',
    rules: ['SURVIVAL MODE ENGAGED', 'All position increases: BLOCKED', 'Margin Shield: MAXIMUM', 'Observe and preserve'],
  },
};

export function ProtocolStatesView() {
  const { currentElement, setElement, setView } = useGameStore();

  return (
    <div className="relative w-full h-full bg-[#030208] overflow-y-auto">
      {/* Background gradient */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(155,89,255,0.05)_0%,_transparent_70%)]" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="text-[9px] font-bold tracking-[0.4em] text-yellow-400/60 mb-2">✦ VTP ENGINE ✦</div>
          <h2 className="text-2xl font-black tracking-[0.2em] text-white">PROTOCOL STATE ENGINE</h2>
          <p className="text-xs text-white/40 tracking-widest mt-1">SELECT YOUR TERRAIN · UNDERSTAND YOUR CONSTRAINTS</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {VTP_ELEMENTS.map(({ element, symbol, tagline }, i) => {
            const detail = elementDetails[element];
            const isActive = element === currentElement;
            return (
              <motion.div
                key={element}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                onClick={() => setElement(element)}
                className={`cursor-pointer rounded border p-4 transition-all duration-300 ${
                  isActive ? 'bg-white/5' : 'bg-black/20 hover:bg-white/3'
                }`}
                style={{
                  borderColor: isActive ? detail.color + 'aa' : detail.color + '33',
                  boxShadow: isActive ? `0 0 20px ${detail.color}33` : 'none',
                }}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className="text-2xl font-bold"
                    style={{ color: detail.color, textShadow: `0 0 10px ${detail.color}88` }}
                  >
                    {symbol}
                  </div>
                  <div>
                    <div className="text-xs font-bold tracking-widest text-white">{element.toUpperCase()}</div>
                    <div className="text-[8px] text-white/40 tracking-wider">{tagline}</div>
                  </div>
                  {isActive && (
                    <div
                      className="ml-auto text-[8px] font-bold tracking-widest px-1.5 py-0.5 rounded"
                      style={{ color: detail.color, borderColor: detail.color + '66', border: '1px solid' }}
                    >
                      ACTIVE
                    </div>
                  )}
                </div>
                <p className="text-[10px] text-white/60 leading-relaxed mb-3">{detail.description}</p>
                <div className="space-y-1">
                  {detail.rules.map((rule) => (
                    <div key={rule} className="flex items-center gap-1.5">
                      <div className="w-1 h-1 rounded-full" style={{ backgroundColor: detail.color }} />
                      <span className="text-[9px] text-white/50 tracking-wide">{rule}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-8 text-center">
          <button onClick={() => setView('control-center')} className="btn-ghost text-xs">
            ← RETURN TO CONTROL CENTER
          </button>
        </div>
      </div>
    </div>
  );
}
