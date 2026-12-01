'use strict';
/* Emberwild — keyboard and mouse input. Keys are tracked as a set of
   codes; the mouse is tracked in world coordinates once the camera is
   known. One-shot actions (eat, build, restart) are queued as flags the
   main loop consumes, so a key press is never lost between frames. */
window.SG = window.SG || {};

SG.createInput = function (canvas) {
  const input = {
    keys: new Set(),
    mouseScreen: { x: SG.VIEW_W / 2, y: SG.VIEW_H / 2 },
    mouseWorld: { x: 0, y: 0 },
    mouseDown: false,
    clicked: false,       // left button went down this frame
    rightClicked: false,  // right button went down this frame
    pressed: new Set(),   // key codes that went down this frame
  };

  window.addEventListener('keydown', (ev) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(ev.code)) ev.preventDefault();
    if (!ev.repeat) input.pressed.add(ev.code);
    input.keys.add(ev.code);
  });
  window.addEventListener('keyup', (ev) => input.keys.delete(ev.code));
  window.addEventListener('blur', () => { input.keys.clear(); input.mouseDown = false; });

  const toDesign = (ev) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) * (SG.VIEW_W / rect.width),
      y: (ev.clientY - rect.top) * (SG.VIEW_H / rect.height),
    };
  };
  canvas.addEventListener('mousemove', (ev) => { input.mouseScreen = toDesign(ev); });
  canvas.addEventListener('mousedown', (ev) => {
    if (ev.button === 0) { input.mouseDown = true; input.clicked = true; }
    if (ev.button === 2) input.rightClicked = true;
  });
  window.addEventListener('mouseup', (ev) => { if (ev.button === 0) input.mouseDown = false; });
  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

  /** Called by the main loop at the end of each frame. */
  input.endFrame = function () {
    input.clicked = false;
    input.rightClicked = false;
    input.pressed.clear();
  };
  /** True in the single frame a key went down. */
  input.wasPressed = function (code) { return input.pressed.has(code); };
  input.down = function (code) { return input.keys.has(code); };
  return input;
};
