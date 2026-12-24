// Input: keyboard + mouse translated into commands. The world never sees
// raw keys, so tests and screenshot staging can inject the same commands.

export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_MAP = 'map';

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  let mouseDown = false;
  let mouseX = 0;
  let mouseY = 0;

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (!keys.has(key)) pressed.add(key);
    keys.add(key);
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));
  canvas.addEventListener('pointerdown', (event) => {
    mouseDown = true;
    mouseX = event.clientX;
    mouseY = event.clientY;
    pressed.add('click');
  });
  window.addEventListener('pointerup', () => { mouseDown = false; });
  canvas.addEventListener('pointermove', (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
  });

  function command() {
    let moveX = 0;
    let moveY = 0;
    if (keys.has('a') || keys.has('arrowleft')) moveX -= 1;
    if (keys.has('d') || keys.has('arrowright')) moveX += 1;
    if (keys.has('w') || keys.has('arrowup')) moveY -= 1;
    if (keys.has('s') || keys.has('arrowdown')) moveY += 1;
    // Hold the mouse to walk toward the pointer (keyboard+mouse play).
    if (mouseDown && moveX === 0 && moveY === 0) {
      moveX = (mouseX - window.innerWidth / 2) / 220;
      moveY = (mouseY - window.innerHeight / 2) / 220;
      const len = Math.hypot(moveX, moveY);
      if (len > 1) { moveX /= len; moveY /= len; }
      if (len < 0.12) { moveX = 0; moveY = 0; }
    }
    return {
      moveX,
      moveY,
      sprint: keys.has('shift'),
      interact: pressed.has('e') || pressed.has(' ') || pressed.has('click'),
      bell: pressed.has('b'),
    };
  }

  function action() {
    if (pressed.has('enter') || pressed.has('click')) return ACTION_CONFIRM;
    if (pressed.has('escape') || pressed.has('p')) return ACTION_PAUSE;
    if (pressed.has('m')) return ACTION_MAP;
    return null;
  }

  function endFrame() {
    pressed.clear();
  }

  return { command, action, endFrame };
}
