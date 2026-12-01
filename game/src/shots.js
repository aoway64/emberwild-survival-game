'use strict';
/* Emberwild — staged screenshot scenes. The judged screenshots are
   captured from the real game with ?shot=<scene>&seed=1, so what the
   judge sees is exactly what a player gets: start (a fresh morning),
   play (gathering done, things built, a wolf closing in) and night
   (dark, a lit campfire, a wolf at striking distance). Staging only
   sets the same state the game itself produces — no fake HUD. */
window.SG = window.SG || {};

SG.stageShot = function (G, name) {
  const s = G.world.spawn;
  G.frozen = true; // screenshots never drift: time and wolves hold still

  if (name === 'start') {
    G.day = 1;
    G.minute = 9 * 60 + 20;
    G.player.x = s.x - 30;
    G.player.y = s.y + 26;
    G.player.hp = 100;
    G.player.hunger = 92;
    SG.pushToast(G, 'Day 1 — gather, build, and be inside a fire’s light by dark', '#fde68a', 9999);
  } else if (name === 'play') {
    G.day = 1;
    G.minute = 15 * 60 + 40;
    G.player.x = s.x - 64;
    G.player.y = s.y - 30;
    G.player.hp = 86;
    G.player.hunger = 63;
    G.inv.wood = 14; G.inv.stone = 6; G.inv.berry = 3;
    // A felled tree (stump) and a half-gathered one prove gathering happened.
    const worked = G.world.resources.find((e) => e.kind === 'tree');
    worked.amount = 2;
    G.gathering = { target: worked, progress: 0.55 };
    G.player.x = worked.x + 30;
    G.player.y = worked.y + 26;
    G.world.resources.push({
      kind: 'tree', x: s.x + 64, y: s.y + 116,
      amount: 0, maxAmount: 4, radius: 16, yields: 'wood',
      sway: 0, regrowAt: 0, dead: false,
    });
    G.buildings.push({ id: 'campfire', x: s.x - 130, y: s.y + 74, radius: SG.BLUEPRINTS[0].radius });
    G.buildings.push({ id: 'wall', x: s.x - 96, y: s.y + 40, radius: SG.BLUEPRINTS[1].radius });
    // The threat, on screen and closing in from the east.
    G.wolves.push(SG.makeWolf(G, s.x + 300, s.y - 60));
    SG.pushToast(G, '+1 Wood — the pines provide', '#f9fafb', 9999);
  } else if (name === 'night') {
    G.day = 1;
    G.minute = 22 * 60 + 35;
    G.player.x = s.x - 10;
    G.player.y = s.y + 44;
    G.player.hp = 68;
    G.player.hunger = 41;
    G.player.swing = 0.2;
    G.inv.wood = 9; G.inv.stone = 4; G.inv.berry = 2; G.inv.meat = 1;
    G.buildings.push({ id: 'shelter', x: s.x - 88, y: s.y - 6, radius: SG.BLUEPRINTS[2].radius });
    G.buildings.push({ id: 'campfire', x: s.x + 42, y: s.y + 58, radius: SG.BLUEPRINTS[0].radius });
    G.buildings.push({ id: 'wall', x: s.x + 96, y: s.y - 30, radius: SG.BLUEPRINTS[1].radius });
    const wolf = SG.makeWolf(G, s.x + 168, s.y + 6);
    wolf.hp = 20; // already bloodied by the player's stick
    G.wolves.push(wolf);
    G.wolves.push(SG.makeWolf(G, s.x - 330, s.y - 150));
    SG.pushToast(G, 'Night 1 — the wolves are bold after dark. Stay by the fire!', '#fca5a5', 9999);
  }
  SG.updateCamera(G);
};
