'use strict';
/* Emberwild — game state and the main loop.
   Survive the meadow: gather wood, stone and berries; eat before hunger
   empties your health; spend resources on a campfire, walls and a
   shelter; and keep the wolves off with a stick, especially at night
   when they hunt harder and the dark closes in. Days survived and
   things built are the score. */
window.SG = window.SG || {};

SG.pushToast = function (G, text, color, ttl) {
  G.toasts.push({ text, color: color || '#f9fafb', ttl: ttl || 2.6 });
  if (G.toasts.length > 3) G.toasts.shift();
};

SG.makeWolf = function (G, x, y) {
  return {
    x, y, hp: SG.WOLF_HP, face: -1, moving: false,
    phase: G.rand() * Math.PI * 2, biteCd: 0, wanderA: G.rand() * Math.PI * 2,
  };
};

SG.updateCamera = function (G) {
  G.camera.x = Math.max(0, Math.min(G.world.widthPx - SG.VIEW_W, G.player.x - SG.VIEW_W / 2));
  G.camera.y = Math.max(0, Math.min(G.world.heightPx - SG.VIEW_H, G.player.y - SG.VIEW_H / 2));
};

function newGame(seed) {
  const world = SG.generateWorld(seed);
  const G = {
    world,
    rand: SG.seededRandom('play:' + seed),
    player: {
      x: world.spawn.x, y: world.spawn.y + 20,
      hp: 100, hunger: 92, moving: false, swing: 0, swingCd: 0,
    },
    inv: { wood: 0, stone: 0, berry: 0, meat: 0 },
    day: 1,
    minute: SG.START_MINUTE,
    totalMinutes: SG.START_MINUTE,
    buildings: [],
    wolves: [],
    toasts: [],
    gathering: null,
    buildMode: false,
    buildIndex: 0,
    gameOver: false,
    frozen: false,
    camera: { x: 0, y: 0 },
    spawnTimer: 6,
    input: null,
  };
  SG.updateCamera(G);
  return G;
}

function blockedAt(G, x, y, r) {
  if (x < r || y < r || x > G.world.widthPx - r || y > G.world.heightPx - r) return true;
  if (SG.inPond(G.world, x, y, -r * 0.4)) return true;
  for (const b of G.buildings) {
    if (Math.hypot(x - b.x, y - b.y) < b.radius + r * 0.7) return true;
  }
  for (const e of G.world.resources) {
    if (e.amount <= 0) continue;
    if (e.kind === 'bush') continue; // you can push through a bush
    if (Math.hypot(x - e.x, y - e.y) < e.radius * 0.7 + r * 0.7) return true;
  }
  return false;
}

function nearestResource(G, maxDist) {
  let best = null, bestD = maxDist;
  for (const e of G.world.resources) {
    if (e.amount <= 0) continue;
    const d = Math.hypot(e.x - G.player.x, e.y - G.player.y);
    if (d < bestD) { best = e; bestD = d; }
  }
  return best;
}

function tryGather(G, dt) {
  const target = nearestResource(G, SG.GATHER_RANGE);
  if (!target) { G.gathering = null; return; }
  if (!G.gathering || G.gathering.target !== target) G.gathering = { target, progress: 0 };
  G.gathering.progress += dt / SG.GATHER_SECONDS;
  if (G.gathering.progress >= 1) {
    G.gathering.progress = 0;
    target.amount -= 1;
    G.inv[target.yields] += 1;
    const names = { wood: 'Wood', stone: 'Stone', berry: 'Berries' };
    SG.pushToast(G, '+1 ' + names[target.yields], '#bbf7d0');
    if (target.amount <= 0 && target.kind === 'bush') {
      target.regrowAt = G.totalMinutes + 360; // berries return in half a day
    }
  }
}

function trySwing(G) {
  const p = G.player;
  if (p.swingCd > 0) return;
  p.swing = SG.STICK_COOLDOWN;
  p.swingCd = SG.STICK_COOLDOWN;
  const aim = Math.atan2(G.input.mouseWorld.y - p.y, G.input.mouseWorld.x - p.x);
  for (const w of G.wolves) {
    const d = Math.hypot(w.x - p.x, w.y - p.y);
    if (d > SG.STICK_RANGE + 14) continue;
    const a = Math.atan2(w.y - p.y, w.x - p.x);
    if (Math.abs(Math.atan2(Math.sin(a - aim), Math.cos(a - aim))) > 1.15) continue;
    w.hp -= SG.STICK_DAMAGE;
    w.x += Math.cos(a) * 22;
    w.y += Math.sin(a) * 22;
    if (w.hp <= 0) {
      w.dead = true;
      G.inv.meat += 1;
      SG.pushToast(G, 'Wolf down! +1 Meat', '#fbcfe8');
    } else {
      SG.pushToast(G, 'Hit! Drive it off!', '#fecaca');
    }
  }
}

function tryBuild(G) {
  const bp = SG.BLUEPRINTS[G.buildIndex];
  const x = G.input.mouseWorld.x, y = G.input.mouseWorld.y;
  for (const [k, v] of Object.entries(bp.cost)) {
    if ((G.inv[k] || 0) < v) {
      SG.pushToast(G, 'Not enough ' + k + ' for a ' + bp.name.toLowerCase(), '#fca5a5');
      return;
    }
  }
  if (SG.inPond(G.world, x, y, 0) || Math.hypot(x - G.player.x, y - G.player.y) < 30) {
    SG.pushToast(G, 'Cannot build there', '#fca5a5');
    return;
  }
  for (const b of G.buildings) if (Math.hypot(x - b.x, y - b.y) < b.radius + bp.radius + 4) {
    SG.pushToast(G, 'Too close to another building', '#fca5a5');
    return;
  }
  for (const [k, v] of Object.entries(bp.cost)) G.inv[k] -= v;
  G.buildings.push({ id: bp.id, x, y, radius: bp.radius });
  SG.pushToast(G, bp.name + ' built!', '#fde68a');
  G.buildMode = false;
}

function eatFood(G) {
  for (const id of ['berry', 'meat']) {
    if (G.inv[id] > 0) {
      G.inv[id] -= 1;
      const f = SG.FOODS[id];
      G.player.hunger = Math.min(100, G.player.hunger + f.hunger);
      G.player.hp = Math.min(100, G.player.hp + f.hp);
      SG.pushToast(G, 'Ate ' + (id === 'berry' ? 'berries' : 'meat') + ' (+' + f.hunger + ' food)', '#bbf7d0');
      return;
    }
  }
  SG.pushToast(G, 'Nothing to eat — gather berries or hunt', '#fca5a5');
}

function spawnWolf(G) {
  const night = SG.isNight(G.minute);
  const cap = night ? 6 : 3;
  if (G.wolves.length >= cap) return;
  const side = Math.floor(G.rand() * 4);
  const cx = G.camera.x, cy = G.camera.y;
  let x, y;
  if (side === 0) { x = cx - 50; y = cy + G.rand() * SG.VIEW_H; }
  else if (side === 1) { x = cx + SG.VIEW_W + 50; y = cy + G.rand() * SG.VIEW_H; }
  else if (side === 2) { x = cx + G.rand() * SG.VIEW_W; y = cy - 50; }
  else { x = cx + G.rand() * SG.VIEW_W; y = cy + SG.VIEW_H + 50; }
  x = Math.max(30, Math.min(G.world.widthPx - 30, x));
  y = Math.max(30, Math.min(G.world.heightPx - 30, y));
  if (SG.inPond(G.world, x, y, 0)) return;
  G.wolves.push(SG.makeWolf(G, x, y));
}

function updateWolf(G, w, dt) {
  const p = G.player;
  const night = SG.isNight(G.minute);
  const d = Math.hypot(p.x - w.x, p.y - w.y);
  const sight = night ? SG.WOLF_SIGHT_NIGHT : SG.WOLF_SIGHT;
  // Firelight and a finished shelter keep wolves at bay.
  let scared = false;
  for (const b of G.buildings) {
    const safeR = b.id === 'campfire' ? 105 : b.id === 'shelter' ? 120 : 0;
    if (safeR && Math.hypot(w.x - b.x, w.y - b.y) < safeR && d > 60) scared = true;
  }
  w.biteCd -= dt;
  let mx = 0, my = 0, speed = 0;
  if (d < sight && !scared) {
    const a = Math.atan2(p.y - w.y, p.x - w.x);
    mx = Math.cos(a); my = Math.sin(a);
    speed = night ? SG.WOLF_SPEED_NIGHT : SG.WOLF_SPEED_DAY;
    if (d < 30 && w.biteCd <= 0) {
      w.biteCd = SG.WOLF_BITE_COOLDOWN;
      p.hp -= SG.WOLF_BITE;
      SG.pushToast(G, 'A wolf bites you! (-' + SG.WOLF_BITE + ' HP)', '#fca5a5');
    }
  } else {
    w.wanderA += (G.rand() - 0.5) * dt * 2;
    mx = Math.cos(w.wanderA); my = Math.sin(w.wanderA);
    speed = 26;
  }
  w.moving = speed > 0 && (Math.abs(mx) + Math.abs(my)) > 0.01;
  if (w.moving) {
    w.face = mx >= 0 ? 1 : -1;
    const nx = w.x + mx * speed * dt;
    const ny = w.y + my * speed * dt;
    if (!blockedAt(G, nx, w.y, 12)) w.x = nx;
    if (!blockedAt(G, w.x, ny, 12)) w.y = ny;
  }
}

function update(G, dt) {
  const p = G.player;
  const input = G.input;

  // Clock: one full cycle per DAY_SECONDS of play.
  const minutesPerSecond = 1440 / SG.DAY_SECONDS;
  G.minute += dt * minutesPerSecond;
  G.totalMinutes += dt * minutesPerSecond;
  if (G.minute >= 1440) {
    G.minute -= 1440;
    G.day += 1;
    SG.pushToast(G, 'Day ' + G.day + ' — you survived the night', '#fde68a', 3.4);
  }
  for (const e of G.world.resources) {
    if (e.kind === 'bush' && e.amount <= 0 && e.regrowAt && G.totalMinutes >= e.regrowAt) {
      e.amount = e.maxAmount;
      e.regrowAt = 0;
    }
  }

  // Hunger and health.
  let mx = 0, my = 0;
  if (input.down('KeyA') || input.down('ArrowLeft')) mx -= 1;
  if (input.down('KeyD') || input.down('ArrowRight')) mx += 1;
  if (input.down('KeyW') || input.down('ArrowUp')) my -= 1;
  if (input.down('KeyS') || input.down('ArrowDown')) my += 1;
  const running = (input.down('ShiftLeft') || input.down('ShiftRight')) && (mx || my);
  p.moving = !!(mx || my);
  const hungerRate = SG.HUNGER_PER_DAY / SG.DAY_SECONDS * (running ? SG.RUN_HUNGER_MULT : 1);
  p.hunger = Math.max(0, p.hunger - hungerRate * dt);
  if (p.hunger <= 0) {
    p.hp -= SG.STARVE_DPS * dt;
    if (G.rand() < dt * 0.4) SG.pushToast(G, 'You are starving — eat something!', '#fca5a5');
  }
  let nearFire = false;
  for (const b of G.buildings) {
    if (b.id === 'campfire' && Math.hypot(p.x - b.x, p.y - b.y) < SG.CAMPFIRE_RADIUS) nearFire = true;
  }
  if (nearFire && p.hunger > 5 && p.hp > 0) p.hp = Math.min(100, p.hp + SG.CAMPFIRE_HEAL_DPS * dt);
  if (p.hp <= 0) { p.hp = 0; G.gameOver = true; }

  // Movement with simple axis-separated collision.
  if (p.moving && !G.gameOver) {
    const len = Math.hypot(mx, my);
    const speed = SG.PLAYER_SPEED * (running ? SG.PLAYER_RUN_MULT : 1);
    const nx = p.x + (mx / len) * speed * dt;
    const ny = p.y + (my / len) * speed * dt;
    if (!blockedAt(G, nx, p.y, SG.PLAYER_RADIUS)) p.x = nx;
    if (!blockedAt(G, p.x, ny, SG.PLAYER_RADIUS)) p.y = ny;
  }

  // Mouse in world coordinates.
  input.mouseWorld.x = input.mouseScreen.x + G.camera.x;
  input.mouseWorld.y = input.mouseScreen.y + G.camera.y;

  // One-shot keys.
  if (input.wasPressed('KeyQ')) eatFood(G);
  if (input.wasPressed('Digit1')) { G.buildMode = true; G.buildIndex = 0; }
  if (input.wasPressed('Digit2')) { G.buildMode = true; G.buildIndex = 1; }
  if (input.wasPressed('Digit3')) { G.buildMode = true; G.buildIndex = 2; }
  if (input.wasPressed('Escape')) G.buildMode = false;
  if (input.rightClicked) G.buildMode = false;

  // Gather (hold E, or hold the mouse on a nearby resource) or act.
  const wantGather = input.down('KeyE') || (input.mouseDown && !!nearestResource(G, SG.GATHER_RANGE + 6));
  if (G.buildMode && input.clicked) tryBuild(G);
  else if (wantGather && !G.gameOver) tryGather(G, dt);
  else {
    G.gathering = null;
    if (input.clicked && !G.gameOver) trySwing(G);
  }
  if (p.swing > 0) p.swing -= dt;
  if (p.swingCd > 0) p.swingCd -= dt;

  // Wolves.
  G.spawnTimer -= dt;
  if (G.spawnTimer <= 0) {
    G.spawnTimer = SG.isNight(G.minute) ? 7 : 14;
    spawnWolf(G);
  }
  for (const w of G.wolves) if (!G.gameOver) updateWolf(G, w, dt);
  G.wolves = G.wolves.filter((w) => !w.dead);

  // Toasts fade.
  for (const t of G.toasts) t.ttl -= dt;
  G.toasts = G.toasts.filter((t) => t.ttl > 0);

  SG.updateCamera(G);
  input.mouseWorld.x = input.mouseScreen.x + G.camera.x;
  input.mouseWorld.y = input.mouseScreen.y + G.camera.y;
}

function statusLine(G) {
  const p = G.player;
  const hh = String(Math.floor((G.minute % 1440) / 60)).padStart(2, '0');
  const mm = String(Math.floor(G.minute % 60)).padStart(2, '0');
  return 'Emberwild. Day ' + G.day + ', ' + hh + ':' + mm + '. Health ' + Math.ceil(p.hp) +
    ' of 100. Hunger ' + Math.ceil(p.hunger) + ' of 100. Wood ' + G.inv.wood + ', stone ' +
    G.inv.stone + ', berries ' + G.inv.berry + ', meat ' + G.inv.meat + '. Buildings: ' +
    G.buildings.length + '. Wolves nearby: ' + G.wolves.length + '.' +
    (G.gameOver ? ' Game over.' : '');
}

function boot() {
  const canvas = document.getElementById('game');
  canvas.width = SG.VIEW_W;
  canvas.height = SG.VIEW_H;
  const ctx = canvas.getContext('2d');
  const statusEl = document.getElementById('status');
  const params = new URLSearchParams(location.search);
  const seed = params.get('seed') || 'emberwild-1';
  let G = newGame(seed);
  G.input = SG.createInput(canvas);
  const input = G.input;

  const shot = params.get('shot');
  if (shot && SG.stageShot) SG.stageShot(G, shot);

  let last = performance.now();
  let statusTimer = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!G.frozen) {
      if (G.gameOver && input.wasPressed('KeyR')) {
        const fresh = newGame(seed);
        fresh.input = input;
        G = fresh;
      } else if (!G.gameOver) {
        update(G, dt);
      } else {
        for (const t of G.toasts) t.ttl -= dt;
        G.toasts = G.toasts.filter((t) => t.ttl > 0);
      }
    }
    SG.render(ctx, G, now);
    statusTimer -= dt;
    if (statusTimer <= 0) {
      statusTimer = 0.25;
      statusEl.textContent = statusLine(G);
    }
    input.endFrame();
    if (shot) window.__shotReady = true;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
