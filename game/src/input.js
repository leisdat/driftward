
export function createInput() {
  const keys = new Set(); const mouse = { x: 0, y: 0, clicked: false };
  window.addEventListener('keydown', (e) => { keys.add(e.code); if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault(); });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  return { keys, mouse, down(code) { return keys.has(code); }, pressed: new Set() };
}
export function planetScreenPos(planet, tick) {
  const cx = 490, cy = 370; const a = planet.angle + tick * planet.speed * 0.02;
  return { x: cx + Math.cos(a) * planet.orbit * 0.92, y: cy + Math.sin(a) * planet.orbit * 0.52, angle: a };
}
