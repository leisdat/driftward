
import { mulberry32, pick, intRange, chance } from './rng.js';
const FIRST = ['Sa','Ve','Thu','On','Kha','Mer','Ael','Cor','Dra','Ly','No','Ze'];
const SECOND = ['ros','yra','le','dine','rum','idian','ion','vus','ara','eth','os','une'];
const TRAITS = {
  Ocean: ['tidal reefs','storm seas','abyssal vents'], Verdant: ['glass forests','ruined arches','spore meadows'],
  Desert: ['glass deserts','buried vaults','wind towers'], Ice: ['frozen methane lakes','aurora fields','ice catacombs'],
  Barren: ['iron dunes','crater fields','silent plains'], Crystal: ['singing crystals','prism caves','light wells'],
  'Gas Giant': ['amber storms','ring shepherd moons','deep currents'], Ruined: ['ancient obelisk','broken habitat rings','colony beacon']
};
const TYPES = ['Ocean','Verdant','Desert','Ice','Barren','Crystal','Gas Giant'];
const ROMAN = ['I','II','III','IV','V'];
const MAP_POS = [[150,150],[390,105],[640,150],[850,110],[210,350],[470,320],[760,350],[330,500],[680,500]];
export function systemName(rng, used) {
  let name = '';
  do { name = pick(rng, FIRST) + pick(rng, SECOND); } while (used.has(name));
  used.add(name); return name;
}
export function generateGalaxy(seed) {
  const rng = mulberry32(seed * 9973 + 11);
  const used = new Set(); const systems = [];
  const names = ['Port Meridian','Saros','Veyra','Thule','Ondine','Kharum','Aelion','Corvus','Meridian Gate'];
  for (let i = 0; i < 9; i++) {
    const isHome = i === 0; const isGate = i === 8;
    const planetCount = isHome ? 3 : isGate ? 1 : intRange(rng, 2, 5);
    const planets = [];
    for (let j = 0; j < planetCount; j++) {
      const type = isGate ? 'Barren' : pick(rng, TYPES);
      planets.push({ id: `${i}-${j}`, name: `${names[i]} ${ROMAN[j]}`, type, trait: pick(rng, TRAITS[type]), radius: 22 + Math.floor(rng()*20), orbit: 150 + j*62 + Math.floor(rng()*20), angle: rng()*Math.PI*2, speed: 0.02 + rng()*0.03, scanned: false, harvested: false, hasFragment: false, ringed: chance(rng, 0.35) });
    }
    systems.push({ id: i, name: names[i], x: MAP_POS[i][0], y: MAP_POS[i][1], planets, hazard: isHome ? 'None' : pick(rng, ['Low','Low','Moderate','High']), isHome, isGate, charted: isHome, neighbours: [] });
  }
  const edges = [[0,1],[0,4],[1,2],[1,5],[2,3],[2,6],[3,6],[4,5],[4,7],[5,6],[5,7],[5,8],[6,8],[7,8]];
  for (const [a,b] of edges) { systems[a].neighbours.push(b); systems[b].neighbours.push(a); }
  // exactly 3 ruined fragment worlds in different non-home systems
  const candidates = [2,5,6];
  candidates.forEach((sysIdx, k) => {
    const sys = systems[sysIdx];
    const p = { id: `${sysIdx}-ruined`, name: `${sys.name} ${ROMAN[sys.planets.length] || 'IV'}`, type: 'Ruined', trait: TRAITS.Ruined[k], radius: 34, orbit: 320, angle: 0.8 + k, speed: 0.015, scanned: false, harvested: false, hasFragment: true, ringed: false };
    sys.planets.push(p);
  });
  return { systems, edges };
}
export function planetYield(planet) {
  const map = { Ocean: {fuel:14,data:8,salvage:0}, Verdant:{fuel:0,data:12,salvage:8}, Desert:{fuel:0,data:4,salvage:14}, Ice:{fuel:10,data:4,salvage:8}, Barren:{fuel:0,data:2,salvage:6}, Crystal:{fuel:0,data:26,salvage:4}, 'Gas Giant':{fuel:20,data:2,salvage:0}, Ruined:{fuel:0,data:16,salvage:10} };
  return map[planet.type] || {fuel:0,data:4,salvage:4};
}
