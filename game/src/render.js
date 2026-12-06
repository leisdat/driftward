
import { COLORS, PLAY_W, HUD_W, VIEW_W, VIEW_H, PLANET_COLORS } from './config.js';
import { planetScreenPos } from './input.js';
import { planetYield } from './galaxy.js';

export function drawStarfield(ctx, tick, w, h) {
  const g = ctx.createLinearGradient(0,0,0,h); g.addColorStop(0,'#070d1f'); g.addColorStop(0.6,'#0a1430'); g.addColorStop(1,'#0d1b3d');
  ctx.fillStyle = g; ctx.fillRect(0,0,w,h);
  for (let i=0;i<170;i++){ const x=(i*173.3+((i*7)%40))%w, y=(i*97.7)%h, s=(i%3)*0.7+0.6; ctx.globalAlpha=0.35+((i*13)%60)/100; ctx.fillStyle= i%9===0?'#57d7ff': i%7===0?'#f0b429':'#ffffff'; ctx.fillRect(x,y,s,s); }
  ctx.globalAlpha=1;
  // nebula glows
  for (const [x,y,r,c] of [[220,140,190,'rgba(87,80,180,0.16)'],[760,560,220,'rgba(20,120,160,0.13)'],[880,120,150,'rgba(240,180,41,0.08)']]){ const rg=ctx.createRadialGradient(x,y,0,x,y,r); rg.addColorStop(0,c); rg.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=rg; ctx.fillRect(x-r,y-r,r*2,r*2); }
}
function panel(ctx,x,y,w,h,fill=COLORS.panel){ ctx.fillStyle=fill; ctx.strokeStyle=COLORS.border; ctx.lineWidth=1.5; ctx.beginPath(); ctx.roundRect(x,y,w,h,10); ctx.fill(); ctx.stroke(); }
function bar(ctx,x,y,w,label,val,max,color){ ctx.fillStyle=COLORS.muted; ctx.font='700 12px system-ui, sans-serif'; ctx.fillText(label.toUpperCase(),x,y); ctx.fillStyle='#f2ead8'; ctx.font='700 15px system-ui, sans-serif'; ctx.textAlign='right'; ctx.fillText(String(Math.round(val)),x+w,y); ctx.textAlign='left'; ctx.fillStyle='#1a2c52'; ctx.fillRect(x,y+7,w,10); ctx.fillStyle=color; ctx.fillRect(x,y+7,w*Math.max(0,Math.min(1,val/max)),10); }
export function drawPlanet(ctx,x,y,r,planet,large=false){
  const [c1,c2]=PLANET_COLORS[planet.type]||['#888','#ccc'];
  const g=ctx.createRadialGradient(x-r*0.4,y-r*0.4,r*0.2,x,y,r); g.addColorStop(0,c2); g.addColorStop(1,c1); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.clip();
  ctx.globalAlpha=0.22; ctx.fillStyle='#000'; for(let i=0;i<4;i++) ctx.fillRect(x-r, y-r+ i*(r*0.55)+6, r*2, r*0.22);
  ctx.globalAlpha=0.18; ctx.fillStyle='#fff'; ctx.beginPath(); ctx.ellipse(x-r*0.3,y-r*0.35,r*0.5,r*0.22,-0.4,0,Math.PI*2); ctx.fill(); ctx.restore();
  if(planet.ringed){ ctx.strokeStyle='rgba(242,234,216,0.75)'; ctx.lineWidth=large?5:3; ctx.beginPath(); ctx.ellipse(x,y,r*1.55,r*0.42,-0.25,0,Math.PI*2); ctx.stroke(); }
  ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.stroke();
}
function drawShip(ctx,x,y,angle,hideLabel=false){
  ctx.save(); ctx.translate(x,y); ctx.rotate(angle);
  ctx.fillStyle='rgba(87,215,255,0.18)'; ctx.beginPath(); ctx.arc(0,0,26,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#f0b429'; ctx.beginPath(); ctx.moveTo(18,0); ctx.lineTo(-12,-10); ctx.lineTo(-7,0); ctx.lineTo(-12,10); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#f2ead8'; ctx.beginPath(); ctx.moveTo(10,0); ctx.lineTo(-6,-5); ctx.lineTo(-6,5); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#57d7ff'; ctx.beginPath(); ctx.arc(4,0,3,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#ff9a3c'; ctx.beginPath(); ctx.moveTo(-12,0); ctx.lineTo(-22,-4); ctx.lineTo(-26,0); ctx.lineTo(-22,4); ctx.closePath(); ctx.fill();
  ctx.restore();
  if (!hideLabel) { ctx.fillStyle='#f2ead8'; ctx.font='700 12px system-ui'; ctx.textAlign='center'; ctx.fillText('KESTREL',x,y+38); ctx.textAlign='left'; }
}
function drawLog(ctx,state,x,y,w,title='SURVEY LOG'){
  panel(ctx,x,y,w,118,'rgba(10,20,44,0.92)');
  ctx.fillStyle=COLORS.amber; ctx.font='700 13px Georgia, serif'; ctx.fillText(title,x+14,y+22);
  ctx.fillStyle=COLORS.cream; ctx.font='13px system-ui, sans-serif';
  state.log.slice(0,5).forEach((line,i)=>{ ctx.fillText(line.slice(0,92), x+14, y+44+i*16); });
}
function drawHUD(ctx,state){
  const x=PLAY_W; panel(ctx,x+8,10,HUD_W-16,780,'rgba(13,26,54,0.97)');
  ctx.fillStyle=COLORS.amber; ctx.font='700 22px Georgia, serif'; ctx.fillText('DRIFTWARD',x+24,44);
  ctx.fillStyle=COLORS.muted; ctx.font='12px system-ui'; ctx.fillText('Survey ship KESTREL  •  Veyra Reaches',x+24,64);
  const sys=state.galaxy.systems[state.currentSystem];
  ctx.fillStyle=COLORS.cream; ctx.font='700 16px Georgia, serif'; ctx.fillText(sys.name,x+24,94);
  ctx.fillStyle=COLORS.cyan; ctx.font='12px system-ui'; ctx.fillText(state.view==='map'?'SECTOR CHART':'SYSTEM SURVEY  •  Sol '+state.sol,x+24,112);
  bar(ctx,x+24,142,246,'Fuel',state.fuel,100,'#f0b429');
  bar(ctx,x+24,182,246,'Data',state.data,200,'#57d7ff');
  bar(ctx,x+24,222,246,'Salvage',state.salvage,100,'#c39bff');
  bar(ctx,x+24,262,246,'Hull',state.hull,100, state.hull>40?'#6ee7a0':'#ff6b6b');
  ctx.fillStyle=COLORS.muted; ctx.font='700 12px system-ui'; ctx.fillText('SIGNAL FRAGMENTS',x+24,308);
  for(let i=0;i<3;i++){ ctx.beginPath(); ctx.arc(x+34+i*34,334,12,0,Math.PI*2); ctx.fillStyle= i<state.fragments?'#f0b429':'#1a2c52'; ctx.fill(); ctx.strokeStyle=COLORS.amber; ctx.stroke(); ctx.fillStyle= i<state.fragments?'#111':'#9db2d1'; ctx.font='700 11px system-ui'; ctx.textAlign='center'; ctx.fillText(String(i+1),x+34+i*34,338); ctx.textAlign='left'; }
  ctx.fillStyle=COLORS.cream; ctx.font='700 15px system-ui'; ctx.fillText(`${state.fragments} / 3 recovered`,x+140,339);
  panel(ctx,x+24,362,246,86,'#122242');
  ctx.fillStyle=COLORS.amber; ctx.font='700 11px system-ui'; ctx.fillText('OBJECTIVE',x+38,382);
  ctx.fillStyle=COLORS.cream; ctx.font='13px system-ui';
  const obj = state.fragments>=3 ? 'Reach the Meridian Gate and dock.' : 'Chart planets, gather resources, recover 3 Signal Fragments.';
  wrap(ctx,obj,x+38,402,218,17);
  if(state.signal){ ctx.fillStyle=COLORS.cyan; ctx.font='700 13px system-ui'; ctx.fillText(state.signal,x+24,478); }
  ctx.fillStyle=COLORS.muted; ctx.font='12px system-ui';
  const lines=['WASD / Arrows  fly the Kestrel','E  scan / skim fuel   H  harvest','C  recover fragment   M  sector map','R  refuel at Port Meridian station'];
  lines.forEach((l,i)=>ctx.fillText(l,x+24,520+i*20));
  ctx.fillStyle=COLORS.amber; ctx.font='700 13px Georgia, serif'; ctx.fillText('SURVEY LOG',x+24,618);
  ctx.fillStyle=COLORS.cream; ctx.font='11.5px system-ui';
  state.log.slice(0,6).forEach((line,i)=>{ wrap(ctx,line,x+24,638+i*24,246,12,2); });
}
function wrap(ctx,text,x,y,maxW,lh,maxLines=3){ const words=text.split(' '); let line='', yy=y, n=0; for(const wd of words){ const test=line?line+' '+wd:wd; if(ctx.measureText(test).width>maxW && line){ ctx.fillText(line,x,yy); yy+=lh; line=wd; n++; if(n>=maxLines-1) break; } else line=test; } if(line) ctx.fillText(line,x,yy); }

export function renderGame(ctx,state){
  drawStarfield(ctx,state.tick,VIEW_W,VIEW_H);
  if(state.view==='title') return renderTitle(ctx,state);
  if(state.view==='end') return renderEnd(ctx,state);
  if(state.view==='map') return renderMap(ctx,state);
  renderSystem(ctx,state);
  drawHUD(ctx,state);
  drawLog(ctx,state,18,662,944);
  if(state.card) renderCard(ctx,state);
}
function renderTitle(ctx,state){
  ctx.fillStyle=COLORS.amber; ctx.font='700 64px Georgia, serif'; ctx.textAlign='center'; ctx.fillText('DRIFTWARD',640,260);
  ctx.fillStyle=COLORS.cream; ctx.font='20px system-ui'; ctx.fillText('Chart the Veyra Reaches. Recover the lost fleet\u2019s three Signal Fragments.',640,310);
  ctx.fillText('Keep the Kestrel fuelled, patched and curious \u2014 then open the Meridian Gate.',640,340);
  ctx.fillStyle=COLORS.cyan; ctx.font='700 18px system-ui'; ctx.fillText('Press ENTER to launch  \u2022  M for sector map',640,430); ctx.textAlign='left';
}
function renderSystem(ctx,state){
  const sys=state.galaxy.systems[state.currentSystem];
  // star
  const sx=150, sy=150; const sg=ctx.createRadialGradient(sx,sy,0,sx,sy,90); sg.addColorStop(0,'rgba(255,220,120,0.9)'); sg.addColorStop(0.35,'rgba(240,180,41,0.55)'); sg.addColorStop(1,'rgba(240,180,41,0)'); ctx.fillStyle=sg; ctx.fillRect(sx-90,sy-90,180,180);
  ctx.fillStyle='#ffd76a'; ctx.beginPath(); ctx.arc(sx,sy,30,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#fff3c4'; ctx.beginPath(); ctx.arc(sx-8,sy-8,16,0,Math.PI*2); ctx.fill();
  ctx.fillStyle=COLORS.cream; ctx.font='700 15px Georgia, serif'; ctx.fillText(sys.name.toUpperCase(),24,36);
  ctx.fillStyle=COLORS.muted; ctx.font='13px system-ui'; ctx.fillText(`${sys.planets.length} worlds  \u2022  Hazard ${sys.hazard}  \u2022  Sol ${state.sol}`,24,56);
  // orbits
  ctx.strokeStyle='rgba(120,160,220,0.22)'; ctx.lineWidth=1;
  for(const p of sys.planets){ ctx.beginPath(); ctx.ellipse(490,370,p.orbit*0.92,p.orbit*0.52,0,0,Math.PI*2); ctx.stroke(); }
  // station for home
  if(sys.isHome){ ctx.fillStyle='#122242'; ctx.strokeStyle=COLORS.cyan; ctx.fillRect(700,110,120,54); ctx.strokeRect(700,110,120,54); ctx.fillStyle=COLORS.cyan; ctx.font='700 12px system-ui'; ctx.fillText('PORT MERIDIAN',710,132); ctx.fillStyle=COLORS.cream; ctx.font='11px system-ui'; ctx.fillText('Station  \u2022  Press R',710,150); }
  if(sys.isGate){ ctx.strokeStyle=COLORS.amber; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(760,200,52,0,Math.PI*2); ctx.stroke(); ctx.fillStyle=COLORS.amber; ctx.font='700 13px system-ui'; ctx.fillText('MERIDIAN GATE',690,275); }
  // asteroids
  ctx.fillStyle='#8a7f72'; for(let i=0;i<7;i++){ const ax=180+((i*113+state.tick*0.15*(i%3+1))%720), ay=520+((i*37)%90); ctx.beginPath(); ctx.arc(ax,ay,6+(i%4)*3,0,Math.PI*2); ctx.fill(); }
  ctx.fillStyle=COLORS.muted; ctx.font='11px system-ui'; ctx.fillText('ASTEROID DRIFT \u2014 collision costs Hull',24,652);
  // planets
  for(const p of sys.planets){ const pos=state.planetPos?.[p.id]||planetScreenPos(p,state.tick); drawPlanet(ctx,pos.x,pos.y,p.radius,p); const labelLift = state.scanning===p.id ? 22 : 0; ctx.fillStyle= p.scanned?COLORS.cream:COLORS.muted; ctx.font='700 12px system-ui'; ctx.textAlign='center'; ctx.fillText(p.name,pos.x,pos.y+p.radius+18+labelLift); ctx.font='11px system-ui'; ctx.fillStyle=COLORS.cyan; ctx.fillText(p.scanned?p.type:'? uncharted',pos.x,pos.y+p.radius+33+labelLift); ctx.textAlign='left';
    if(state.scanning===p.id){ ctx.strokeStyle=COLORS.cyan; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(pos.x,pos.y,p.radius+16,-Math.PI/2,-Math.PI/2+Math.PI*2*state.scanProgress); ctx.stroke(); ctx.fillStyle=COLORS.cyan; ctx.font='700 13px system-ui'; ctx.textAlign='center'; ctx.fillText(`SCANNING ${Math.round(state.scanProgress*100)}%`,pos.x,pos.y-p.radius-24); ctx.textAlign='left'; }
  }
  drawShip(ctx,state.ship.x,state.ship.y,state.ship.angle);
  if(state.nearPlanet){ ctx.fillStyle='rgba(10,20,44,0.92)'; ctx.strokeStyle=COLORS.cyan; ctx.fillRect(300,598,380,44); ctx.strokeRect(300,598,380,44); ctx.fillStyle=COLORS.cream; ctx.font='700 13px system-ui'; ctx.fillText(state.nearPlanet.scanned?` ${state.nearPlanet.name} \u2014 H harvest  \u2022  E rescan`:` ${state.nearPlanet.name} \u2014 Hold E to scan`,312,626); }
}
function renderMap(ctx,state){
  ctx.fillStyle=COLORS.amber; ctx.font='700 28px Georgia, serif'; ctx.fillText('SECTOR CHART \u2014 VEYRA REACHES',28,44);
  ctx.fillStyle=COLORS.muted; ctx.font='14px system-ui'; ctx.fillText('Click a neighbouring system to jump. Jumps cost Fuel by distance.',28,68);
  // routes
  for(const [a,b] of state.galaxy.edges){ const A=state.galaxy.systems[a],B=state.galaxy.systems[b]; ctx.strokeStyle= (A.charted&&B.charted)?'rgba(240,180,41,0.65)':'rgba(120,160,220,0.3)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(A.x+40,A.y+70); ctx.lineTo(B.x+40,B.y+70); ctx.stroke(); }
  for(const sys of state.galaxy.systems){ const x=sys.x+40,y=sys.y+70; const sel=sys.id===state.selectedSystem, cur=sys.id===state.currentSystem;
    ctx.beginPath(); ctx.arc(x,y, cur?26:20,0,Math.PI*2); ctx.fillStyle= sys.isGate&&!state.gateRevealed?'#1a2c52': sys.charted?'#f0b429':'#2a4a7a'; ctx.fill(); ctx.strokeStyle= sel?'#57d7ff': cur?'#fff':'#9db2d1'; ctx.lineWidth=sel?4:2; ctx.stroke();
    ctx.fillStyle= sys.charted?'#111':'#f2ead8'; ctx.font='700 12px system-ui'; ctx.textAlign='center'; ctx.fillText(sys.isGate&&!state.gateRevealed?'?':String(sys.planets.length),x,y+4);
    ctx.fillStyle=COLORS.cream; ctx.font='700 13px system-ui'; ctx.fillText(sys.isGate&&!state.gateRevealed?'Unknown Signal':sys.name,x,y+42); ctx.textAlign='left';
    if(cur) drawShip(ctx,x,y-44, -0.4, true);
  }
  const sel=state.galaxy.systems[state.selectedSystem];
  panel(ctx,920,92,332,360);
  ctx.fillStyle=COLORS.amber; ctx.font='700 20px Georgia, serif'; ctx.fillText(sel.name,940,126);
  ctx.fillStyle=COLORS.cream; ctx.font='14px system-ui';
  const rows=[`Worlds: ${sel.planets.length}`,`Hazard: ${sel.hazard}`,`Status: ${sel.charted?'Charted':'Uncharted'}`,`Distance: ${sel.id===state.currentSystem?'Here':(6+Math.abs(sel.id-state.currentSystem)*3)+' ly'}`,`Jump cost: ${sel.id===state.currentSystem?'0':(5+Math.abs(sel.id-state.currentSystem)*2)+' Fuel'}`,`Fuel aboard: ${Math.round(state.fuel)}  \u2022  Data: ${state.data}`];
  rows.forEach((r,i)=>ctx.fillText(r,940,160+i*28));
  ctx.fillStyle=COLORS.cyan; ctx.font='700 13px system-ui'; wrap(ctx, sel.isHome?'Port Meridian station: refuel and repair here with Salvage.': sel.isGate?'The Meridian Gate. Dock here with all 3 fragments to go home.':'Rich survey targets. Ruined worlds may hide a Signal Fragment.',940,340,290,18);
  panel(ctx,920,470,332,150,'#122242'); ctx.fillStyle=COLORS.amber; ctx.font='700 12px system-ui'; ctx.fillText('SHIP STATUS',940,496); ctx.fillStyle=COLORS.cream; ctx.font='14px system-ui'; ctx.fillText(`Fuel ${Math.round(state.fuel)}  \u2022  Hull ${Math.round(state.hull)}  \u2022  Salvage ${state.salvage}`,940,524); ctx.fillText(`Fragments ${state.fragments}/3  \u2022  Charted ${state.chartedCount}/9 systems`,940,548); ctx.fillText(`Planets charted: ${state.planetsCharted}`,940,572);
  drawLog(ctx,state,18,662,880,'SURVEY LOG \u2014 SECTOR CHART');
}
function renderCard(ctx,state){
  const p=state.card; if(!p) return;
  ctx.fillStyle='rgba(3,6,16,0.72)'; ctx.fillRect(0,0,PLAY_W,VIEW_H);
  panel(ctx,110,90,760,520,'#0e1f42');
  ctx.fillStyle=COLORS.amber; ctx.font='700 13px system-ui'; ctx.fillText(p.type.toUpperCase()+' WORLD  \u2022  SCAN COMPLETE',138,128);
  ctx.fillStyle=COLORS.cream; ctx.font='700 36px Georgia, serif'; ctx.fillText(p.name,138,168);
  drawPlanet(ctx,250,320,92,p,true);
  ctx.fillStyle=COLORS.cyan; ctx.font='700 14px system-ui'; ctx.fillText(p.trait,470,210);
  ctx.fillStyle=COLORS.cream; ctx.font='16px system-ui';
  const y=planetYield(p);
  const desc = p.hasFragment ? 'A colony beacon pulses beneath the broken habitat rings. A Signal Fragment is here \u2014 intact, waiting to be recovered.' : p.type==='Ruined' ? 'Broken habitat rings orbit a silent colony. No fragment here, but the archive is rich.' : `Survey complete. ${p.trait} confirmed across the surface. This world can be harvested for the stores listed below.`;
  wrap(ctx,desc,470,240,360,22,5);
  ctx.font='700 15px system-ui'; ctx.fillStyle=COLORS.amber; ctx.fillText(`Yield:  +${y.fuel} Fuel   +${y.data} Data   +${y.salvage} Salvage`,470,380);
  ctx.fillStyle=COLORS.cream; ctx.font='14px system-ui';
  if(p.hasFragment){ ctx.fillStyle='#ffd76a'; ctx.font='700 17px system-ui'; ctx.fillText('SIGNAL FRAGMENT DETECTED',470,424); ctx.fillStyle=COLORS.cream; ctx.font='700 14px system-ui'; ctx.fillText('C  Recover fragment      Esc  Depart',470,458); }
  else ctx.fillText('H  Harvest world      Esc  Depart',470,424);
  ctx.fillStyle=COLORS.muted; ctx.font='12px system-ui'; ctx.fillText('Logged to the Survey Log. Every discovery counts toward the voyage home.',138,580);
}
function renderEnd(ctx,state){
  drawStarfield(ctx,0,VIEW_W,VIEW_H);
  panel(ctx,240,90,800,620,'rgba(13,26,54,0.97)');
  ctx.textAlign='center';
  ctx.fillStyle=COLORS.amber; ctx.font='700 42px Georgia, serif'; ctx.fillText(state.outcome==='win'?'THE WAY HOME IS OPEN':'THE KESTREL IS LOST',640,170);
  ctx.fillStyle=COLORS.cream; ctx.font='18px system-ui';
  if (state.outcome==='win') { ctx.fillText('All three Signal Fragments recovered.',640,204); ctx.fillText('The Meridian Gate unfolds \u2014 Port Meridian answers.',640,230); }
  else ctx.fillText('The survey ends here, but the log survives for the next Kestrel.',640,208);
  ctx.textAlign='left';
  const stats=[['Voyage length',`${state.sol} sols`],['Systems charted',`${state.chartedCount} / 9`],['Planets charted',String(state.planetsCharted)],['Data gathered',String(state.data)],['Salvage collected',String(state.salvage)],['Signal Fragments',`${state.fragments} / 3`],['Hull remaining',`${Math.round(state.hull)}%`],['Fuel remaining',`${Math.round(state.fuel)}`]];
  stats.forEach((s,i)=>{ const y=270+i*34; ctx.fillStyle=COLORS.muted; ctx.font='15px system-ui'; ctx.fillText(s[0],330,y); ctx.fillStyle=COLORS.cream; ctx.font='700 17px system-ui'; ctx.textAlign='right'; ctx.fillText(s[1],950,y); ctx.textAlign='left'; ctx.strokeStyle='rgba(120,160,220,0.25)'; ctx.beginPath(); ctx.moveTo(330,y+10); ctx.lineTo(950,y+10); ctx.stroke(); });
  ctx.fillStyle=COLORS.amber; ctx.font='700 14px Georgia, serif'; ctx.fillText('SURVEY LOG \u2014 FINAL ENTRIES',330,580);
  ctx.fillStyle=COLORS.cream; ctx.font='13px system-ui'; state.log.slice(0,3).forEach((l,i)=>ctx.fillText(l.slice(0,88),330,606+i*20));
  ctx.fillStyle=COLORS.cyan; ctx.font='700 15px system-ui'; ctx.textAlign='center'; ctx.fillText('Press ENTER to fly a new voyage',640,690); ctx.textAlign='left';
}
