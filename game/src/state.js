
import { generateGalaxy } from './galaxy.js';
export function createState(seed) {
  const galaxy = generateGalaxy(seed);
  return {
    seed, galaxy, view: 'title', sol: 1, tick: 0,
    fuel: 80, data: 24, salvage: 12, hull: 100, fragments: 0,
    currentSystem: 0, selectedSystem: 1, chartedCount: 1, planetsCharted: 0,
    ship: { x: 430, y: 430, vx: 0, vy: 0, angle: -0.5 },
    scanning: null, scanProgress: 0, card: null, outcome: null,
    gateRevealed: false, signal: '',
    log: []
  };
}
export function addLog(state, text) {
  state.log.unshift(`Sol ${state.sol} \u2014 ${text}`);
  if (state.log.length > 9) state.log.pop();
}
export function seedLog(state) {
  state.log = [
    'Sol 14 \u2014 Saros IV: glass deserts. Ancient obelisk logged. +12 Data',
    'Sol 12 \u2014 Veyra II: glass forests surveyed. +8 Salvage, +10 Data',
    'Sol 10 \u2014 Ondine I: tidal reefs charted. Skimmed +14 Fuel',
    'Sol 8 \u2014 Thule III: aurora fields over frozen methane lakes',
    'Sol 5 \u2014 Departed Port Meridian. The Veyra Reaches await.'
  ];
}
