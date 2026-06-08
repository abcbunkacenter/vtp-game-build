export type VTPElement = 'Still Water' | 'Rising Wind' | 'Split Tide' | 'Unity Storm' | 'Apex Void';

export interface VolatilityMetric {
  symbol: string;
  value: number;
  status: 'ELEVATED' | 'HIGH' | 'VOLATILE' | 'WEAK' | 'STRONG' | 'BIO' | 'STABLE';
  trend: number[];
}

export interface Greek {
  symbol: string;
  name: string;
  channel: string;
  status: 'BALANCED' | 'ELEVATED' | 'RESTRICTED' | 'SPIKING';
  value: number;
}

export interface HomeostasisQuadrant {
  name: string;
  level: number;
  status: 'OPTIMAL' | 'STRAINED' | 'CRITICAL';
}

export interface ProtocolStatus {
  name: string;
  state: 'ACTIVE' | 'DETECTED' | 'RESTRICTED' | 'LOCKED' | 'PRESERVE';
}

export interface SessionInfo {
  city: string;
  time: string;
  timezone: string;
  marketStatus: string;
  volatilityLevel: string;
}

export interface VTPGameState {
  currentElement: VTPElement;
  volatilityDashboard: VolatilityMetric[];
  greeks: Greek[];
  homeostasis: HomeostasisQuadrant[];
  protocolStatus: ProtocolStatus[];
  sessions: SessionInfo[];
  transmissionLog: string[];
  systemIntegrity: number;
}

const elementConfig: Record<VTPElement, { color: string; fogColor: string; ambientIntensity: number }> = {
  'Still Water': { color: '#00bfff', fogColor: '#001a2e', ambientIntensity: 0.3 },
  'Rising Wind': { color: '#00ff88', fogColor: '#001a0e', ambientIntensity: 0.5 },
  'Split Tide': { color: '#9b59ff', fogColor: '#0d0020', ambientIntensity: 0.6 },
  'Unity Storm': { color: '#ff6600', fogColor: '#1a0500', ambientIntensity: 0.8 },
  'Apex Void': { color: '#ff0055', fogColor: '#1a0010', ambientIntensity: 0.9 },
};

export { elementConfig };

export const MOCK_STATE: VTPGameState = {
  currentElement: 'Split Tide',
  systemIntegrity: 92.7,
  volatilityDashboard: [
    { symbol: 'VOLI', value: 1.42, status: 'ELEVATED', trend: [1.1, 1.2, 1.35, 1.42] },
    { symbol: 'VIX', value: 21.87, status: 'ELEVATED', trend: [18, 19.5, 20.8, 21.87] },
    { symbol: 'VVIX', value: 134.52, status: 'HIGH', trend: [120, 125, 130, 134.52] },
    { symbol: 'SKEW', value: 143.21, status: 'ELEVATED', trend: [138, 140, 142, 143.21] },
    { symbol: 'HYG', value: 74.38, status: 'WEAK', trend: [76, 75.5, 75, 74.38] },
    { symbol: 'TLT', value: 92.17, status: 'BIO', trend: [90, 91, 92, 92.17] },
    { symbol: 'DX', value: 105.31, status: 'STRONG', trend: [103, 104, 105, 105.31] },
    { symbol: 'IWM', value: 198.64, status: 'WEAK', trend: [202, 201, 200, 198.64] },
    { symbol: 'SMH', value: 246.73, status: 'VOLATILE', trend: [240, 243, 248, 246.73] },
    { symbol: 'BNO', value: 27.48, status: 'ELEVATED', trend: [25, 26, 27, 27.48] },
    { symbol: 'GLD', value: 218.45, status: 'BIO', trend: [215, 216, 217, 218.45] },
  ],
  greeks: [
    { symbol: 'Δ', name: 'Delta', channel: 'FLOW CHANNEL', status: 'BALANCED', value: 0.52 },
    { symbol: 'Γ', name: 'Gamma', channel: 'PRESSURE CHANNEL', status: 'ELEVATED', value: 0.08 },
    { symbol: 'Θ', name: 'Theta', channel: 'TIME CHANNEL', status: 'RESTRICTED', value: -0.31 },
    { symbol: 'ϑ', name: 'Vega', channel: 'VOLATILITY CHANNEL', status: 'SPIKING', value: 0.19 },
  ],
  homeostasis: [
    { name: 'Physical', level: 72, status: 'OPTIMAL' },
    { name: 'Emotional', level: 58, status: 'STRAINED' },
    { name: 'Mental', level: 65, status: 'OPTIMAL' },
    { name: 'Spiritual', level: 81, status: 'OPTIMAL' },
  ],
  protocolStatus: [
    { name: 'Gamma Sword', state: 'ACTIVE' },
    { name: 'Shadow Flow', state: 'DETECTED' },
    { name: 'Theta Net', state: 'RESTRICTED' },
    { name: 'Position Size', state: 'LOCKED' },
    { name: 'Margin Shield', state: 'PRESERVE' },
  ],
  sessions: [
    { city: 'Tokyo', time: '22:30', timezone: 'JST', marketStatus: 'ACTIVE', volatilityLevel: 'ELEVATED' },
    { city: 'London', time: '14:30', timezone: 'BST', marketStatus: 'ACTIVE', volatilityLevel: 'ELEVATED' },
    { city: 'New York', time: '09:30', timezone: 'EST', marketStatus: 'ACTIVE', volatilityLevel: 'ELEVATED' },
  ],
  transmissionLog: [
    '17:41:15  Split Tide engaged. System is balanced.',
    '17:41:26  Shadow Flow detected in Gamma Channel.',
    '17:41:35  Theta Net restricted to preserve timeline.',
    '17:41:43  Market volatility rising across all sectors.',
    '17:42:39  Protocol initialized. Awaiting input.',
  ],
};

export const VTP_ELEMENTS: { element: VTPElement; symbol: string; tagline: string }[] = [
  { element: 'Still Water', symbol: '◯', tagline: 'CALM · CLARITY · FOUNDATION' },
  { element: 'Rising Wind', symbol: '〰', tagline: 'MOTION · BUILD · MOMENTUM' },
  { element: 'Split Tide', symbol: '◒', tagline: 'TENSION · BALANCE · DECISION' },
  { element: 'Unity Storm', symbol: '⟳', tagline: 'CONVERGENCE · POWER · FLOW' },
  { element: 'Apex Void', symbol: '◎', tagline: 'TRANSCEND · RELEASE · RENEW' },
];
