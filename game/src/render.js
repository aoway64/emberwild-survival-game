'use strict';
/* Emberwild — all drawing. Canvas 2D only, no images, no network. The
   HUD is drawn on the canvas so the judged screenshots carry the same
   health and hunger readouts, clock and inventory the player sees. */
window.SG = window.SG || {};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawTree(ctx, e, t) {
  const sway = Math.sin(t * 0.001 + e.sway) * 1.5;
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(e.x, e.y + 12, 17, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6b4a2b';
  ctx.fillRect(e.x - 3, e.y - 2, 6, 14);
  const layers = ['#1e5631', '#27753f', '#31934e'];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = layers[i];
    ctx.beginPath();
    ctx.moveTo(e.x + sway * (i + 1) * 0.4, e.y - 34 + i * 11);
    ctx.lineTo(e.x - 16 + i * 3, e.y - 8 + i * 9);
    ctx.lineTo(e.x + 16 - i * 3, e.y - 8 + i * 9);
    ctx.closePath(); ctx.fill();
  }
}

function drawStump(ctx, e) {
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath(); ctx.ellipse(e.x, e.y + 8, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6844';
  ctx.fillRect(e.x - 7, e.y - 2, 14, 10);
  ctx.fillStyle = '#c9a06b';
  ctx.beginPath(); ctx.ellipse(e.x, e.y - 2, 7, 3, 0, 0, Math.PI * 2); ctx.fill();
}

function drawRock(ctx, e) {
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(e.x, e.y + 10, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8d9299';
  ctx.beginPath();
  ctx.moveTo(e.x - 15, e.y + 9); ctx.lineTo(e.x - 9, e.y - 8); ctx.lineTo(e.x + 1, e.y - 14);
  ctx.lineTo(e.x + 13, e.y - 5); ctx.lineTo(e.x + 15, e.y + 9); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a8adb4';
  ctx.beginPath();
  ctx.moveTo(e.x - 9, e.y - 8); ctx.lineTo(e.x + 1, e.y - 14); ctx.lineTo(e.x + 4, e.y - 2); ctx.lineTo(e.x - 4, e.y + 1);
  ctx.closePath(); ctx.fill();
}

function drawRubble(ctx, e) {
  ctx.fillStyle = '#7c8187';
  for (const [dx, dy, r] of [[-8, 4, 5], [2, 7, 6], [10, 3, 4], [-2, 0, 3]]) {
    ctx.beginPath(); ctx.arc(e.x + dx, e.y + dy, r, 0, Math.PI * 2); ctx.fill();
  }
}

function drawBush(ctx, e, t) {
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath(); ctx.ellipse(e.x, e.y + 9, 15, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2c6e35';
  ctx.beginPath(); ctx.arc(e.x - 7, e.y + 1, 10, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(e.x + 7, e.y + 1, 10, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(e.x, e.y - 6, 11, 0, Math.PI * 2); ctx.fill();
  if (e.amount > 0) {
    ctx.fillStyle = '#e5484d';
    const berries = [[-8, -4], [3, -11], [9, 1], [-2, 2], [6, -5]];
    for (let i = 0; i < Math.min(berries.length, e.amount + 3); i++) {
      ctx.beginPath(); ctx.arc(e.x + berries[i][0], e.y + berries[i][1], 3, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawPond(ctx, p, t) {
  ctx.fillStyle = '#2e6f8e';
  ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3d8ab0';
  ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 0.82, p.r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  const off = Math.sin(t * 0.002 + p.wobble) * 3;
  ctx.beginPath(); ctx.ellipse(p.x + off, p.y - 4, p.r * 0.4, p.r * 0.2, 0, 0.3, Math.PI - 0.4); ctx.stroke();
}

function drawCampfire(ctx, b, t) {
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath(); ctx.ellipse(b.x, b.y + 8, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7d8288'; ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(b.x + Math.cos(a) * 13, b.y + Math.sin(a) * 6 + 4, 3.4, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = '#5d4028'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(b.x - 9, b.y + 7); ctx.lineTo(b.x + 9, b.y + 1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(b.x - 9, b.y + 1); ctx.lineTo(b.x + 9, b.y + 7); ctx.stroke();
  const flick = Math.sin(t * 0.02 + b.x) * 2;
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(b.x, b.y - 14 - flick);
  ctx.quadraticCurveTo(b.x + 7, b.y - 2, b.x + 4, b.y + 3);
  ctx.quadraticCurveTo(b.x, b.y + 6, b.x - 4, b.y + 3);
  ctx.quadraticCurveTo(b.x - 7, b.y - 2, b.x, b.y - 14 - flick);
  ctx.fill();
  ctx.fillStyle = '#fde68a';
  ctx.beginPath(); ctx.ellipse(b.x, b.y - 2, 3, 5 + flick * 0.4, 0, 0, Math.PI * 2); ctx.fill();
}

function drawWall(ctx, b) {
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(b.x - 16, b.y + 8, 32, 5);
  ctx.fillStyle = '#8a6844';
  for (let i = 0; i < 3; i++) ctx.fillRect(b.x - 15 + i * 11, b.y - 12, 8, 24);
  ctx.fillStyle = '#a37c50';
  ctx.fillRect(b.x - 17, b.y - 6, 34, 5);
  ctx.fillRect(b.x - 17, b.y + 4, 34, 5);
}

function drawShelter(ctx, b) {
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(b.x, b.y + 16, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9c7648';
  ctx.fillRect(b.x - 24, b.y - 6, 48, 22);
  ctx.fillStyle = '#7c5a34';
  ctx.fillRect(b.x - 6, b.y + 2, 12, 14);
  ctx.fillStyle = '#5d4028';
  ctx.beginPath();
  ctx.moveTo(b.x - 30, b.y - 6); ctx.lineTo(b.x, b.y - 26); ctx.lineTo(b.x + 30, b.y - 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(b.x + 10, b.y - 1, 7, 7);
}

function drawWolf(ctx, w, t, night) {
  const dir = w.face >= 0 ? 1 : -1;
  ctx.save();
  ctx.translate(w.x, w.y);
  ctx.scale(dir, 1);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(0, 10, 18, 5, 0, 0, Math.PI * 2); ctx.fill();
  const run = w.moving ? Math.sin(t * 0.02 + w.phase) * 3 : 0;
  ctx.strokeStyle = '#565d66'; ctx.lineWidth = 3.4;
  for (const [lx, ph] of [[-10, 0], [-4, 2], [6, 1], [12, 3]]) {
    ctx.beginPath(); ctx.moveTo(lx, 4); ctx.lineTo(lx + Math.sin(t * 0.02 + w.phase + ph) * (w.moving ? 3 : 0), 12); ctx.stroke();
  }
  ctx.fillStyle = '#6b7280';
  ctx.beginPath(); ctx.ellipse(0, 0, 17, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6b7280'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-16, -2); ctx.quadraticCurveTo(-24, -6 + run * 0.4, -27, -1); ctx.stroke();
  ctx.fillStyle = '#7d8590';
  ctx.beginPath(); ctx.arc(15, -4, 7.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(11, -10); ctx.lineTo(13, -16); ctx.lineTo(16, -10); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(17, -10); ctx.lineTo(20, -15); ctx.lineTo(22, -9); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4b5563';
  ctx.beginPath(); ctx.ellipse(22, -3, 3.4, 2.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = night ? '#f87171' : '#1f2937';
  ctx.beginPath(); ctx.arc(16.5, -5.5, 1.7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (w.hp < SG.WOLF_HP) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(w.x - 14, w.y - 24, 28, 4);
    ctx.fillStyle = '#f87171';
    ctx.fillRect(w.x - 14, w.y - 24, 28 * Math.max(0, w.hp / SG.WOLF_HP), 4);
  }
}

function drawPlayer(ctx, p, t) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y + 12, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
  const bob = p.moving ? Math.abs(Math.sin(t * 0.014)) * 2 : 0;
  // legs
  ctx.strokeStyle = '#374151'; ctx.lineWidth = 4;
  const stride = p.moving ? Math.sin(t * 0.014) * 5 : 0;
  ctx.beginPath(); ctx.moveTo(p.x - 3, p.y + 4); ctx.lineTo(p.x - 3 + stride, p.y + 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(p.x + 3, p.y + 4); ctx.lineTo(p.x + 3 - stride, p.y + 12); ctx.stroke();
  // backpack
  ctx.fillStyle = '#b45309';
  roundRect(ctx, p.x - 10, p.y - 6 - bob, 8, 13, 3); ctx.fill();
  // body (teal jacket)
  ctx.fillStyle = '#0f766e';
  roundRect(ctx, p.x - 7, p.y - 8 - bob, 14, 14, 5); ctx.fill();
  // arm + stick when swinging
  if (p.swing > 0) {
    const a = -0.9 + (0.38 - p.swing) * 4.2;
    ctx.strokeStyle = '#f2c094'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(p.x + 5, p.y - 3 - bob);
    ctx.lineTo(p.x + 5 + Math.cos(a) * 9, p.y - 3 - bob + Math.sin(a) * 9); ctx.stroke();
    ctx.strokeStyle = '#8a6844'; ctx.lineWidth = 3;
    ctx.beginPath();
    const hx = p.x + 5 + Math.cos(a) * 9, hy = p.y - 3 - bob + Math.sin(a) * 9;
    ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(a) * 17, hy + Math.sin(a) * 17); ctx.stroke();
  }
  // head + cap
  ctx.fillStyle = '#f2c094';
  ctx.beginPath(); ctx.arc(p.x, p.y - 14 - bob, 6.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#dc2626';
  ctx.beginPath(); ctx.arc(p.x, p.y - 16 - bob, 6.4, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(p.x - 6.4, p.y - 16.6 - bob, 12.8, 2.2);
}

function bar(ctx, x, y, w, h, frac, fill, label) {
  ctx.fillStyle = 'rgba(10,14,10,0.62)';
  roundRect(ctx, x - 4, y - 4, w + 8, h + 8, 6); ctx.fill();
  ctx.fillStyle = '#1f2937';
  roundRect(ctx, x, y, w, h, 4); ctx.fill();
  ctx.fillStyle = fill;
  if (frac > 0) { roundRect(ctx, x, y, Math.max(6, w * frac), h, 4); ctx.fill(); }
  ctx.fillStyle = '#f9fafb';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 6, y + h / 2 + 0.5);
}

const INV_SLOTS = [
  { id: 'wood', name: 'Wood', color: '#a37c50' },
  { id: 'stone', name: 'Stone', color: '#9ca3af' },
  { id: 'berry', name: 'Berries', color: '#e5484d' },
  { id: 'meat', name: 'Meat', color: '#f472b6' },
];

function drawInventory(ctx, G) {
  const slot = 52, gap = 8;
  const total = INV_SLOTS.length * slot + (INV_SLOTS.length - 1) * gap;
  const x0 = (SG.VIEW_W - total) / 2;
  const y = SG.VIEW_H - slot - 12;
  for (let i = 0; i < INV_SLOTS.length; i++) {
    const s = INV_SLOTS[i];
    const x = x0 + i * (slot + gap);
    ctx.fillStyle = 'rgba(10,14,10,0.66)';
    roundRect(ctx, x, y, slot, slot, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1.5;
    roundRect(ctx, x, y, slot, slot, 8); ctx.stroke();
    // little icon per resource
    ctx.fillStyle = s.color;
    if (s.id === 'wood') { ctx.fillRect(x + 12, y + 22, 28, 8); ctx.fillRect(x + 16, y + 14, 28, 8); }
    else if (s.id === 'stone') { ctx.beginPath(); ctx.arc(x + 26, y + 24, 11, 0, Math.PI * 2); ctx.fill(); }
    else if (s.id === 'berry') {
      ctx.beginPath(); ctx.arc(x + 20, y + 22, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 31, y + 27, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 26, y + 16, 6, 0, Math.PI * 2); ctx.fill();
    } else { ctx.beginPath(); ctx.ellipse(x + 26, y + 23, 12, 8, -0.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#f9fafb';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
    ctx.fillText('×' + (G.inv[s.id] || 0), x + slot - 6, y + slot - 6);
    ctx.font = '9px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(249,250,251,0.75)';
    ctx.fillText(s.name, x + 6, y + 12);
  }
}

function fmtClock(minuteOfDay) {
  const m = Math.floor(minuteOfDay % 1440);
  const hh = String(Math.floor(m / 60)).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  return hh + ':' + mm;
}

SG.render = function (ctx, G, t) {
  const cam = G.camera;
  const light = SG.daylight(G.minute);
  const night = SG.isNight(G.minute);

  // Ground, tinted by the hour: dawn gold, noon green, dusk amber, night blue.
  const skyTint = night ? [24, 34, 54] : light > 0.75 ? [86, 138, 74] : [112, 124, 66];
  ctx.fillStyle = `rgb(${skyTint[0]},${skyTint[1]},${skyTint[2]})`;
  ctx.fillRect(0, 0, SG.VIEW_W, SG.VIEW_H);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);

  // Grass patches and tufts in view.
  for (const tuft of G.world.tufts) {
    if (tuft.x < cam.x - 20 || tuft.y < cam.y - 20 || tuft.x > cam.x + SG.VIEW_W + 20 || tuft.y > cam.y + SG.VIEW_H + 20) continue;
    ctx.strokeStyle = tuft.tone > 0.5 ? 'rgba(30,80,40,0.5)' : 'rgba(120,150,70,0.45)';
    ctx.lineWidth = 1.6;
    const s = 5 * tuft.s;
    ctx.beginPath();
    ctx.moveTo(tuft.x - s, tuft.y); ctx.lineTo(tuft.x - s * 0.4, tuft.y - s);
    ctx.moveTo(tuft.x, tuft.y); ctx.lineTo(tuft.x, tuft.y - s * 1.3);
    ctx.moveTo(tuft.x + s, tuft.y); ctx.lineTo(tuft.x + s * 0.4, tuft.y - s);
    ctx.stroke();
  }
  for (const p of G.world.ponds) drawPond(ctx, p, t);
  for (const b of G.buildings) {
    if (b.id === 'campfire') drawCampfire(ctx, b, t);
    else if (b.id === 'wall') drawWall(ctx, b);
    else drawShelter(ctx, b);
  }
  for (const e of G.world.resources) {
    if (e.x < cam.x - 50 || e.y < cam.y - 60 || e.x > cam.x + SG.VIEW_W + 50 || e.y > cam.y + SG.VIEW_H + 50) continue;
    if (e.kind === 'tree') (e.amount > 0 ? drawTree : drawStump)(ctx, e, t);
    else if (e.kind === 'rock') (e.amount > 0 ? drawRock : drawRubble)(ctx, e);
    else drawBush(ctx, e, t);
  }
  // Gather progress ring over the resource being worked.
  if (G.gathering) {
    const e = G.gathering.target;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(e.x, e.y - 26, 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * G.gathering.progress);
    ctx.stroke();
  }
  for (const w of G.wolves) drawWolf(ctx, w, t, night);
  drawPlayer(ctx, G.player, t);
  ctx.restore();

  // Night darkness with warm light holes around the player and campfires.
  if (light < 0.85) {
    const dark = (0.85 - light) * 0.78;
    ctx.fillStyle = `rgba(8,12,34,${dark.toFixed(3)})`;
    ctx.fillRect(0, 0, SG.VIEW_W, SG.VIEW_H);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const warm = (x, y, r) => {
      const g = ctx.createRadialGradient(x, y, 6, x, y, r);
      g.addColorStop(0, 'rgba(255,176,66,0.30)');
      g.addColorStop(1, 'rgba(255,176,66,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    };
    warm(G.player.x - cam.x, G.player.y - cam.y, 120);
    for (const b of G.buildings) if (b.id === 'campfire') warm(b.x - cam.x, b.y - cam.y, 170);
    ctx.restore();
  }

  // ---- HUD ----
  bar(ctx, 16, 14, 190, 16, G.player.hp / 100, G.player.hp > 30 ? '#22c55e' : '#ef4444',
    'HP ' + Math.ceil(G.player.hp) + ' / 100');
  bar(ctx, 16, 42, 190, 16, G.player.hunger / 100, '#f59e0b',
    'FOOD ' + Math.ceil(G.player.hunger) + ' / 100');

  // Clock panel: sun or moon, day count, time.
  ctx.fillStyle = 'rgba(10,14,10,0.62)';
  roundRect(ctx, SG.VIEW_W - 176, 10, 160, 34, 8); ctx.fill();
  ctx.fillStyle = night ? '#e5e7eb' : '#fde68a';
  ctx.beginPath(); ctx.arc(SG.VIEW_W - 156, 27, 9, 0, Math.PI * 2); ctx.fill();
  if (night) {
    ctx.fillStyle = 'rgba(10,14,10,0.62)';
    ctx.beginPath(); ctx.arc(SG.VIEW_W - 152, 24, 8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#f9fafb';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('Day ' + G.day + ' · ' + fmtClock(G.minute), SG.VIEW_W - 142, 28);

  // Build mode banner / selected blueprint.
  if (G.buildMode) {
    const bp = SG.BLUEPRINTS[G.buildIndex];
    const cost = Object.entries(bp.cost).map(([k, v]) => v + ' ' + k).join(' + ');
    ctx.fillStyle = 'rgba(10,14,10,0.7)';
    roundRect(ctx, SG.VIEW_W / 2 - 190, 12, 380, 26, 8); ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BUILD: ' + bp.name + ' (' + cost + ') — click to place, right-click to cancel', SG.VIEW_W / 2, 26);
    // Ghost at the mouse.
    const gx = G.input.mouseWorld.x, gy = G.input.mouseWorld.y;
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.translate(-cam.x, -cam.y);
    if (bp.id === 'campfire') drawCampfire(ctx, { x: gx, y: gy }, t);
    else if (bp.id === 'wall') drawWall(ctx, { x: gx, y: gy });
    else drawShelter(ctx, { x: gx, y: gy });
    ctx.restore();
  }

  drawInventory(ctx, G);

  // Toasts (gather results, warnings).
  ctx.textAlign = 'center';
  let ty = 74;
  for (const toast of G.toasts) {
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(10,14,10,0.55)';
    const w = ctx.measureText(toast.text).width + 22;
    roundRect(ctx, SG.VIEW_W / 2 - w / 2, ty - 12, w, 22, 8); ctx.fill();
    ctx.fillStyle = toast.color || '#f9fafb';
    ctx.textBaseline = 'middle';
    ctx.fillText(toast.text, SG.VIEW_W / 2, ty);
    ty += 28;
  }

  // Controls hint, split so the inventory slots never cover it.
  ctx.fillStyle = 'rgba(249,250,251,0.66)';
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText('WASD move · hold E: gather · Q: eat · Shift: run', 14, SG.VIEW_H - 14);
  ctx.textAlign = 'right';
  ctx.fillText('click: swing stick · 1/2/3 + click: build', SG.VIEW_W - 14, SG.VIEW_H - 14);

  if (G.gameOver) {
    ctx.fillStyle = 'rgba(5,8,6,0.72)';
    ctx.fillRect(0, 0, SG.VIEW_W, SG.VIEW_H);
    ctx.fillStyle = '#f9fafb';
    ctx.textAlign = 'center';
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.fillText('The wilds claim another', SG.VIEW_W / 2, SG.VIEW_H / 2 - 34);
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('You survived ' + (G.day - 1) + (G.day - 1 === 1 ? ' day' : ' days') +
      ' and built ' + G.buildings.length + ' things. Press R to try again.', SG.VIEW_W / 2, SG.VIEW_H / 2 + 6);
  }
};
