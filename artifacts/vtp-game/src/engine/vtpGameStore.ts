import { create } from 'zustand';
import { MOCK_STATE, VTPGameState, VTPElement, elementConfig } from './mockMarketState';

type GameView = 'gateway' | 'control-center' | 'still-water-basin' | 'protocol-states';

interface GameStore extends VTPGameState {
  view: GameView;
  shadowLanternActive: boolean;
  setView: (view: GameView) => void;
  setElement: (element: VTPElement) => void;
  toggleShadowLantern: () => void;
  elementColor: string;
  elementFogColor: string;
}

export const useGameStore = create<GameStore>((set, get) => ({
  ...MOCK_STATE,
  view: 'gateway',
  shadowLanternActive: false,
  elementColor: elementConfig['Split Tide'].color,
  elementFogColor: elementConfig['Split Tide'].fogColor,

  setView: (view) => set({ view }),

  setElement: (element) => {
    const cfg = elementConfig[element];
    set({
      currentElement: element,
      elementColor: cfg.color,
      elementFogColor: cfg.fogColor,
    });
  },

  toggleShadowLantern: () => {
    const active = !get().shadowLanternActive;
    set({ shadowLanternActive: active });
  },
}));
