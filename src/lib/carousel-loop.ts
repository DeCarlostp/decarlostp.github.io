// Where the "More projects" carousel is, as numbers only, so it can be tested without a
// browser (scripts/carousel-loop.test.mjs). One source of truth: `target` is the project
// asked for, `position` is what's drawn, and both count upwards for ever. Going past the
// last project is one more step, never a rewind; the index is the target modulo the count.

/** How quickly the drawn position catches up, and the most cards it passes a second. */
const STIFFNESS = 16;
const MAX_SPEED = 14;
/** A drag this far, in cards, or a flick this fast, in px a millisecond, moves on. */
const DRAG = 0.2;
const FLICK = 0.35;

export const wrap = (i: number, count: number) => ((i % count) + count) % count;

/** How far slide `i` is from the middle, in cards: negative is to the left. */
export const offset = (i: number, position: number, count: number) => wrap(i - position + count / 2, count) - count / 2;

/** How many projects a swipe moves. `dragged` is in cards and `velocity` in px/ms, both positive towards the next. */
export function swipeSteps(dragged: number, velocity: number) {
  const flicked = Math.abs(velocity) > FLICK && Math.sign(velocity) === Math.sign(dragged);
  if (!flicked && Math.abs(dragged) < DRAG) return 0;
  return Math.sign(dragged) * Math.max(1, Math.round(Math.abs(dragged)));
}

export function createLoop(count: number) {
  let target = 0;
  let position = 0;
  let speed = 0;

  return {
    get target() {
      return target;
    },
    get position() {
      return position;
    },
    /** The project the carousel is on, or on its way to. */
    get index() {
      return wrap(target, count);
    },
    /** One press is one step, however many are still on their way. */
    step(by: number) {
      target += by;
    },
    /** Goes to a project the short way round. */
    goTo(index: number) {
      const half = Math.floor((count - 1) / 2);
      target += wrap(index - target + half, count) - half;
    },
    /** A finger is holding the cards: draw them where it is. */
    hold(at: number) {
      position = at;
      speed = 0;
    },
    /** Lets go, `steps` on from where the target was when the finger landed. */
    release(from: number, steps: number) {
      target = from + steps;
    },
    /** Moves `seconds` towards the target. False once it has arrived. */
    tick(seconds: number) {
      const dt = Math.min(seconds, 0.05);
      // A critically damped spring, solved exactly, so it can't wobble or blow up.
      const away = position - target;
      const pull = (speed + STIFFNESS * away) * dt;
      const decay = Math.exp(-STIFFNESS * dt);
      speed = (speed - STIFFNESS * pull) * decay;
      const moved = target + (away + pull) * decay - position;
      position += Math.max(-MAX_SPEED * dt, Math.min(MAX_SPEED * dt, moved));
      speed = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, speed));
      if (Math.abs(position - target) > 0.001 || Math.abs(speed) > 0.01) return true;
      position = target;
      speed = 0;
      return false;
    },
  };
}
