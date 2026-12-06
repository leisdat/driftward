
import { seedLog } from './state.js';
export function applyShot(state, name) {
  seedLog(state);
  state.sol = 14; state.data = 148; state.salvage = 35; state.fuel = 62; state.hull = 84; state.fragments = 1; state.chartedCount = 4; state.planetsCharted = 9;
  if (name === 'system' || name === 'scan') {
    state.view = 'system'; state.currentSystem = 2; state.galaxy.systems[2].charted = true; state.galaxy.systems[1].charted = true; state.galaxy.systems[4].charted = true;
    state.signal = 'Signal: strong \u2014 fragment in this system';
    const sys = state.galaxy.systems[2];
    state.planetPos = {};
    // composed positions: verdant ringed hero planet, plus others
    sys.planets.forEach((p,i)=>{ p.scanned = i<2; });
    const hero = sys.planets.find(p=>p.type==='Verdant') || sys.planets[0];
    hero.type='Verdant'; hero.trait='glass forests'; hero.ringed=true; hero.radius=66; hero.scanned=false;
    state.planetPos[hero.id]={x:590,y:278};
    sys.planets.filter(p=>p!==hero).slice(0,3).forEach((p,i)=>{ const pos=[[250,480],[820,180],[840,470]][i]; state.planetPos[p.id]={x:pos[0],y:pos[1]}; if(p.radius>44) p.radius=36; });
    state.ship.x=435; state.ship.y=385; state.ship.angle=-0.35;
    state.scanning=hero.id; state.scanProgress=0.7; state.nearPlanet=hero;
    if(name==='scan'){
      const ruined = sys.planets.find(p=>p.hasFragment) || sys.planets[sys.planets.length-1];
      ruined.scanned=true; state.card=ruined; state.scanning=null; state.scanProgress=0;
      state.log.unshift('Sol 14 \u2014 Veyra ruin: colony beacon found. Signal Fragment detected.');
    }
  }
  if (name === 'map') {
    state.view='map'; state.selectedSystem=2; state.currentSystem=0;
    [0,1,2,4].forEach(id=>state.galaxy.systems[id].charted=true);
    state.fuel=62; state.data=148;
  }
  if (name === 'end') {
    state.view='end'; state.outcome='win'; state.fragments=3; state.sol=31; state.data=286; state.salvage=54; state.hull=72; state.fuel=38; state.chartedCount=8; state.planetsCharted=21;
    state.log=['Sol 31 \u2014 Meridian Gate: docked. The way home is open.','Sol 29 \u2014 Kharum ruin: third Signal Fragment recovered.','Sol 24 \u2014 Veyra ruin: second Signal Fragment recovered.','Sol 14 \u2014 Saros IV: glass deserts. Ancient obelisk logged. +12 Data'];
  }
}
