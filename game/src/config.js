'use strict';
/* Emberwild — shared tuning constants. Loaded first; every other file
   reads the game balance from here so the whole game stays consistent. */
window.SG = window.SG || {};

SG.TILE = 32;                 // world tile size in pixels
SG.WORLD_W = 50;              // world width in tiles  (1600 px)
SG.WORLD_H = 38;              // world height in tiles (1216 px)
SG.VIEW_W = 960;              // canvas design width
SG.VIEW_H = 540;              // canvas design height

SG.DAY_SECONDS = 240;         // one full day+night cycle, real seconds
SG.START_MINUTE = 8 * 60;     // the game opens at 08:00 on day 1

SG.PLAYER_SPEED = 148;        // px per second
SG.PLAYER_RUN_MULT = 1.55;    // shift to run (burns hunger faster)
SG.PLAYER_RADIUS = 13;

SG.HUNGER_PER_DAY = 62;       // hunger points lost over a full day
SG.RUN_HUNGER_MULT = 1.9;
SG.STARVE_DPS = 2.2;          // hp per second lost at zero hunger
SG.CAMPFIRE_HEAL_DPS = 3.0;   // hp per second regained near a lit campfire
SG.CAMPFIRE_RADIUS = 110;

SG.GATHER_SECONDS = 0.75;     // hold-to-gather time per yield
SG.GATHER_RANGE = 58;         // px from player centre to resource centre

SG.WOLF_HP = 30;
SG.WOLF_SPEED_DAY = 62;
SG.WOLF_SPEED_NIGHT = 96;
SG.WOLF_BITE = 8;             // hp per bite
SG.WOLF_BITE_COOLDOWN = 1.0;  // seconds between bites
SG.WOLF_SIGHT = 250;          // px chase radius (bigger at night)
SG.WOLF_SIGHT_NIGHT = 330;
SG.STICK_DAMAGE = 10;
SG.STICK_RANGE = 52;
SG.STICK_COOLDOWN = 0.38;

/* Build blueprints: costs are inventory keys. Campfires light the night
   and heal; walls block wolves; a shelter is the long-term goal. */
SG.BLUEPRINTS = [
  { id: 'campfire', name: 'Campfire', key: '1', cost: { wood: 5, stone: 3 }, radius: 15 },
  { id: 'wall',     name: 'Wooden wall', key: '2', cost: { wood: 4 }, radius: 15 },
  { id: 'shelter',  name: 'Shelter', key: '3', cost: { wood: 12, stone: 6 }, radius: 26 },
];

SG.FOODS = {
  berry: { hunger: 22, hp: 0 },
  meat:  { hunger: 45, hp: 5 },
};
