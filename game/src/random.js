'use strict';
/* Emberwild — deterministic randomness. A seeded PRNG (mulberry32) drives
   world generation and staged screenshot scenes, so the same seed always
   grows the same forest and two runs of the entry agree byte for byte. */
window.SG = window.SG || {};

/** Hash a string seed into a 32-bit integer (FNV-1a). */
SG.hashSeed = function (text) {
  let h = 0x811c9dc5;
  const s = String(text);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
};

/** mulberry32: tiny, fast, deterministic PRNG. Returns a () => [0,1). */
SG.rng = function (seedInt) {
  let a = seedInt >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** A fresh PRNG for a numeric or string seed. */
SG.seededRandom = function (seed) {
  return SG.rng(typeof seed === 'number' ? seed : SG.hashSeed(seed));
};
