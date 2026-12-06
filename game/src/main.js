
import { createState, addLog, seedLog } from './state.js';
import { createInput, planetScreenPos } from './input.js';
import { renderGame } from './render.js';
import { applyShot } from './shots.js';
import { planetYield } from './galaxy.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
let state = createState(Number.isFinite(seed) ? seed : 7);
const input = createInput();
seedLog(state);
if (params.get('shot')) { applyShot(state, params.get('shot')); }
else { state.view = 'title'; }

let last = performance.now(); let scanHeld = 0;
canvas.addEventListener('mousemove', (e)=>{ const r=canvas.getBoundingClientRect(); input.mouse.x=(e.clientX-r.left)*(1280/r.width); input.mouse.y=(e.clientY-r.top)*(800/r.height); });
canvas.addEventListener('click', ()=>{ input.mouse.clicked=true; });

function dist(a,b){ return Math.hypot(a.x-b.x, a.y-b.y); }
function currentPlanets(){ return state.galaxy.systems[state.currentSystem].planets; }
function nearestPlanet(){
  let best=null, bd=1e9;
  for(const p of currentPlanets()){ const pos=(state.planetPos && state.planetPos[p.id]) || planetScreenPos(p, state.tick); const d=dist(state.ship,pos); if(d<bd){bd=d;best={planet:p,pos,d};} }
  return best && bd < (best.planet.radius+58) ? best : null;
}
function jumpTo(id){
  const cur=state.galaxy.systems[state.currentSystem];
  if(!cur.neighbours.includes(id)) return;
  const cost=5+Math.abs(id-state.currentSystem)*2;
  if(state.fuel<cost){ addLog(state,'Not enough Fuel to jump. Skim a gas giant or return to Port Meridian.'); return; }
  state.fuel-=cost; state.currentSystem=id; state.sol+=1; state.ship.x=430; state.ship.y=430;
  const sys=state.galaxy.systems[id];
  if(!sys.charted){ sys.charted=true; state.chartedCount++; addLog(state, `${sys.name} reached. ${sys.planets.length} worlds on the scope.`); }
  else addLog(state, `Jumped to ${sys.name}.`);
  const hasFrag=sys.planets.some(p=>p.hasFragment && !p.harvested);
  state.signal= hasFrag ? 'Signal: strong \u2014 fragment in this system' : '';
  state.view='system';
  checkStranded();
}
function checkStranded(){
  const sys=state.galaxy.systems[state.currentSystem];
  const canRefuel = sys.isHome || sys.planets.some(p=>p.type==='Gas Giant');
  if(state.fuel<=0 && !canRefuel){ state.view='end'; state.outcome='lose'; }
  if(state.hull<=0){ state.view='end'; state.outcome='lose'; }
}
function doScan(dt){
  const near=nearestPlanet(); state.nearPlanet=near?near.planet:null;
  if(!near) { state.scanning=null; state.scanProgress=0; return; }
  if(input.down('KeyE') && !near.planet.scanned){
    state.scanning=near.planet.id; state.scanProgress+=dt/1.2;
    if(state.scanProgress>=1){ near.planet.scanned=true; state.planetsCharted++; state.data+=6; state.card=near.planet; state.scanning=null; state.scanProgress=0;
      addLog(state, `${near.planet.name}: ${near.planet.trait}. ${near.planet.type} world charted. +6 Data`); }
  } else if(!input.down('KeyE')) { state.scanning=null; state.scanProgress=Math.max(0,state.scanProgress-dt*0.5); }
  if(input.down('KeyE') && near.planet.type==='Gas Giant' && near.planet.scanned){ state.fuel=Math.min(100,state.fuel+dt*10); }
}
function actions(){
  const near=nearestPlanet();
  if(input.keys.has('KeyH') && near && near.planet.scanned && !near.planet.harvested){ const y=planetYield(near.planet); state.fuel=Math.min(120,state.fuel+y.fuel); state.data+=y.data; state.salvage+=y.salvage; near.planet.harvested=true; input.keys.delete('KeyH'); addLog(state, `${near.planet.name} harvested. +${y.fuel} Fuel +${y.data} Data +${y.salvage} Salvage`); }
  if(input.keys.has('KeyC') && near && near.planet.hasFragment && near.planet.scanned && !near.planet.harvested){ near.planet.harvested=true; state.fragments++; input.keys.delete('KeyC'); state.card=null; addLog(state, `${near.planet.name}: Signal Fragment recovered (${state.fragments}/3).`); if(state.fragments>=3){ state.gateRevealed=true; state.galaxy.systems[8].charted=false; addLog(state,'All fragments recovered. The Meridian Gate appears on the sector chart (M).'); } }
  if(input.keys.has('KeyR')){ const sys=state.galaxy.systems[state.currentSystem]; if(sys.isHome && state.salvage>=5){ const need=100-state.fuel; const spend=Math.min(state.salvage, Math.ceil(need/4)+2); state.fuel=100; state.hull=Math.min(100,state.hull+20); state.salvage-=Math.min(5,state.salvage); addLog(state,'Port Meridian: refuelled and patched. -5 Salvage'); } input.keys.delete('KeyR'); }
  if(input.keys.has('Escape')){ state.card=null; input.keys.delete('Escape'); }
  if(input.keys.has('KeyM')){ state.view= state.view==='map'?'system':'map'; input.keys.delete('KeyM'); }
  // gate dock
  if(state.galaxy.systems[state.currentSystem].isGate && state.fragments>=3){ state.view='end'; state.outcome='win'; }
}
const isStagedShot = Boolean(params.get('shot'));
function update(dt){
  state.tick++;
  if (isStagedShot) return;
  if(state.view==='title' && input.keys.has('Enter')){ state.view='system'; input.keys.delete('Enter'); }
  if(state.view==='end' && input.keys.has('Enter')){ const s=createState(state.seed+state.sol); s.view='system'; seedLog(s); state=s; return; }
  if(state.view==='map'){
    if(input.mouse.clicked){ input.mouse.clicked=false; for(const sys of state.galaxy.systems){ if(Math.hypot(input.mouse.x-(sys.x+40), input.mouse.y-(sys.y+70))<30){ state.selectedSystem=sys.id; if(sys.id!==state.currentSystem) jumpTo(sys.id); } } }
    return;
  }
  if(state.view!=='system' || state.card) { if(input.keys.has('Escape')) state.card=null; actions(); return; }
  const thrust=260;
  if(input.down('KeyA')||input.down('ArrowLeft')) state.ship.vx-=thrust*dt;
  if(input.down('KeyD')||input.down('ArrowRight')) state.ship.vx+=thrust*dt;
  if(input.down('KeyW')||input.down('ArrowUp')) state.ship.vy-=thrust*dt;
  if(input.down('KeyS')||input.down('ArrowDown')) state.ship.vy+=thrust*dt;
  state.ship.vx*=0.985; state.ship.vy*=0.985;
  state.ship.x=Math.max(24,Math.min(954,state.ship.x+state.ship.vx*dt));
  state.ship.y=Math.max(70,Math.min(640,state.ship.y+state.ship.vy*dt));
  if(Math.hypot(state.ship.vx,state.ship.vy)>10) state.ship.angle=Math.atan2(state.ship.vy,state.ship.vx);
  if(state.tick%900===0) state.sol++;
  doScan(dt); actions(); checkStranded();
}
function frame(now){ const dt=Math.min(0.05,(now-last)/1000); last=now; update(dt); renderGame(ctx,state); requestAnimationFrame(frame); }
requestAnimationFrame(frame);
