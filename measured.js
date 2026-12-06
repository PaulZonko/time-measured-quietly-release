'use strict';

(() => {
  const play = document.querySelector('#play');
  const reset = document.querySelector('#reset');
  const status = document.querySelector('#timer-status');
  let stored = 0;
  let startedAt = null;
  let hasStarted = false;
  let previouslyRenderedAt;

  function elapsed(now) {
    const running = startedAt === null ? 0 : Math.max(0, now - startedAt);
    return Math.min(quietTime.day, stored + running);
  }

  const refresh = quietTime.schedule(reconcile => {
    const now = Date.now();
    const value = elapsed(now);
    const gap = now < previouslyRenderedAt || now - previouslyRenderedAt >= 2000;
    previouslyRenderedAt = now;
    if (value === quietTime.day) {
      stored = value;
      startedAt = null;
    }
    quietTime.render(value, reconcile || gap, {
      showProgress: value < quietTime.day && hasStarted,
      showStaticProgress: true,
      rate: startedAt === null ? 0 : 1
    });
    const action = startedAt !== null ? 'Pause' : hasStarted ? 'Resume' : 'Start';
    if (play.dataset.tooltip !== action) {
      play.setAttribute('aria-label', action);
      play.dataset.tooltip = action;
    }
    play.classList.toggle('is-running', startedAt !== null);
    reset.disabled = !hasStarted;
    if (value === quietTime.day && document.activeElement === play) reset.focus();
    play.disabled = value === quietTime.day;
    return startedAt === null ? Infinity : 1000 - value % 1000;
  });

  play.addEventListener('click', () => {
    const now = Date.now();
    if (elapsed(now) === quietTime.day) {
      refresh(true);
      return;
    }
    if (startedAt === null) {
      status.textContent = hasStarted ? 'Timer resumed.' : 'Timer started.';
      hasStarted = true;
      startedAt = now;
    } else {
      stored = elapsed(now);
      startedAt = null;
      status.textContent = 'Timer paused.';
    }
    refresh(true);
  });

  reset.addEventListener('click', () => {
    stored = 0;
    startedAt = null;
    hasStarted = false;
    status.textContent = 'Timer reset.';
    play.focus();
    refresh(true);
  });

  refresh(true);
})();
