// Keyboard and mouse, folded into one plain snapshot per frame for
// world.step(): held directions, pressed edges (consumed each frame),
// a click in view pixels, spot keys 1-3, and the mouse position for aim.
import { VIEW } from './day-clock.js';

export function createInput(canvas, onFirstGesture) {
  const held = new Set();
  let pressed = new Set();
  let click = null;
  let mouse = null;
  let gestured = false;

  const gesture = () => {
    if (!gestured) { gestured = true; if (onFirstGesture) onFirstGesture(); }
  };

  const toView = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
      y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
    };
  };

  window.addEventListener('keydown', (event) => {
    gesture();
    const key = event.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'tab'].includes(key)) event.preventDefault();
    if (!event.repeat) pressed.add(key);
    held.add(key);
  });
  window.addEventListener('keyup', (event) => held.delete(event.key.toLowerCase()));
  window.addEventListener('blur', () => held.clear());

  canvas.addEventListener('pointermove', (event) => { mouse = toView(event); });
  canvas.addEventListener('pointerdown', (event) => {
    gesture();
    mouse = toView(event);
    click = { ...mouse };
    pressed.add('mouse');
    held.add('mouse');
    canvas.setPointerCapture(event.pointerId);
  });
  const release = () => held.delete('mouse');
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  const has = (...keys) => keys.some((k) => held.has(k));
  const hit = (...keys) => keys.some((k) => pressed.has(k));

  return {
    /** Snapshot for this frame; clears pressed edges and the click. */
    snapshot() {
      const snap = {
        held: has(' ', 'mouse'),
        left: has('arrowleft', 'a'),
        right: has('arrowright', 'd'),
        up: has('arrowup', 'w'),
        down: has('arrowdown', 's'),
        confirmPressed: hit(' ', 'enter', 'mouse'),
        upPressed: hit('arrowup', 'w'),
        downPressed: hit('arrowdown', 's'),
        shopPressed: hit('b', 'tab'),
        mapPressed: hit('f'),
        bookPressed: hit('c'),
        pausePressed: hit('p', 'escape'),
        restartPressed: hit('r'),
        mutePressed: hit('m'),
        spotPressed: hit('1') ? 0 : hit('2') ? 1 : hit('3') ? 2 : -1,
        click,
        mouse,
      };
      pressed = new Set();
      click = null;
      return snap;
    },
  };
}
