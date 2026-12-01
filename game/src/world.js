'use strict';
/* Emberwild — world generation. From one seed we scatter pine trees,
   boulders, berry bushes, ponds and grass detail over a tile meadow.
   Everything the player can gather is an entity with an amount left;
   gathered trees leave stumps and gathered rocks leave rubble, so the
   screenshots can show gathering as well as the inventory it fills. */
window.SG = window.SG || {};

SG.WORLD_KINDS = {
  tree:  { yields: 'wood',  amount: 4, radius: 16, label: 'Pine tree' },
  rock:  { yields: 'stone', amount: 3, radius: 15, label: 'Boulder' },
  bush:  { yields: 'berry', amount: 2, radius: 14, label: 'Berry bush' },
};

/**
 * Build a world for `seed`. Returns { resources, ponds, tufts, spawn }.
 * Resources near the spawn clearing are placed by hand (a tree, a bush
 * and a boulder within sight) so the first minute always teaches all
 * three gathering verbs whatever the seed.
 */
SG.generateWorld = function (seed) {
  const rand = SG.seededRandom(seed);
  const W = SG.WORLD_W * SG.TILE;
  const H = SG.WORLD_H * SG.TILE;
  const spawn = { x: W / 2, y: H / 2 };
  const resources = [];
  const ponds = [];
  const tufts = [];

  const clearOf = (x, y, r) => {
    if (Math.hypot(x - spawn.x, y - spawn.y) < 120) return false;
    for (const p of ponds) if (Math.hypot(x - p.x, y - p.y) < p.r + r + 10) return false;
    for (const e of resources) if (Math.hypot(x - e.x, y - e.y) < e.radius + r + 14) return false;
    return x > 40 && y > 40 && x < W - 40 && y < H - 40;
  };
  const place = (kind, x, y) => {
    const spec = SG.WORLD_KINDS[kind];
    resources.push({
      kind, x, y,
      amount: spec.amount, maxAmount: spec.amount,
      radius: spec.radius, yields: spec.yields,
      sway: rand() * Math.PI * 2, regrowAt: 0, dead: false,
    });
  };

  // Ponds first: wolves and the player walk around them, fish glint in them.
  const pondCount = 3 + Math.floor(rand() * 2);
  for (let i = 0; i < pondCount; i++) {
    for (let tries = 0; tries < 30; tries++) {
      const x = 120 + rand() * (W - 240);
      const y = 120 + rand() * (H - 240);
      const r = 46 + rand() * 40;
      if (Math.hypot(x - spawn.x, y - spawn.y) < r + 170) continue;
      if (ponds.some((p) => Math.hypot(x - p.x, y - p.y) < p.r + r + 60)) continue;
      ponds.push({ x, y, r, wobble: rand() * Math.PI * 2 });
      break;
    }
  }

  // The teaching trio beside the spawn clearing.
  place('tree', spawn.x - 92, spawn.y - 64);
  place('bush', spawn.x + 96, spawn.y - 40);
  place('rock', spawn.x + 70, spawn.y + 88);

  // The wild forest.
  const wanted = { tree: 64, rock: 22, bush: 26 };
  for (const kind of Object.keys(wanted)) {
    let placed = 0;
    for (let tries = 0; tries < 400 && placed < wanted[kind]; tries++) {
      const x = 50 + rand() * (W - 100);
      const y = 50 + rand() * (H - 100);
      if (!clearOf(x, y, SG.WORLD_KINDS[kind].radius)) continue;
      place(kind, x, y);
      placed++;
    }
  }

  // Grass detail: fixed tufts and dirt flecks, purely decorative.
  for (let i = 0; i < 340; i++) {
    tufts.push({ x: rand() * W, y: rand() * H, s: 0.6 + rand() * 0.9, tone: rand() });
  }

  return { resources, ponds, tufts, spawn, widthPx: W, heightPx: H };
};

/** True when (x, y) is inside a pond (with a small shore margin). */
SG.inPond = function (world, x, y, margin) {
  const m = margin || 0;
  return world.ponds.some((p) => Math.hypot(x - p.x, y - p.y) < p.r - 6 + m);
};

/** Daylight factor for a minute of the day: 0 at deep night, 1 at noon. */
SG.daylight = function (minuteOfDay) {
  const t = (minuteOfDay % 1440) / 1440; // 0..1, 0 = midnight
  const sun = Math.sin((t - 0.25) * Math.PI * 2); // peaks at 12:00
  return Math.max(0, Math.min(1, (sun + 0.25) / 0.95));
};

/** Night is when wolves get bold: roughly 19:30 to 05:30. */
SG.isNight = function (minuteOfDay) {
  const m = minuteOfDay % 1440;
  return m >= 19.5 * 60 || m < 5.5 * 60;
};
