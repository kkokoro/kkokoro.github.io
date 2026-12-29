export function createIdleController(idleMs = 8000) {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lastActivity = Date.now();
  let sleeping = false;
  const listeners = new Set();

  function setSleeping(next) {
    if (sleeping === next) return;
    sleeping = next;
    listeners.forEach((fn) => fn(sleeping));
  }

  function wake() {
    lastActivity = Date.now();
    if (sleeping) setSleeping(false);
  }

  if (!reducedMotion) {
    ["pointermove", "pointerdown", "keydown", "scroll", "touchstart", "wheel"].forEach((evt) => {
      addEventListener(evt, wake, { passive: true });
    });
  }

  function update() {
    if (reducedMotion) return sleeping;
    if (Date.now() - lastActivity > idleMs) setSleeping(true);
    return sleeping;
  }

  return {
    reducedMotion,
    wake,
    update,
    isSleeping: () => sleeping,
    onSleepChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    }
  };
}
