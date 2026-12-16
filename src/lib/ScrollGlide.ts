/** A pause this long ends a scroll, in milliseconds. */
export const SCROLL_PAUSE = 170;

/** How far back the speed looks. */
const MEMORY = 40;
/** Nobody lets go and scrolls again faster than this. */
const REACTION = 250;
/** A glide loses this much of its speed... */
const SLOWER = 0.6;
/** ...within this long, or else it is still being pushed. */
const STEADY = 600;
/** The last bit of a glide crawls along at less than this, in pixels per millisecond. */
const CRAWL = 0.4;

/**
 * A trackpad keeps scrolling for a second or two after the fingers let go, and
 * the browser does not say so. This tells what is left of one scroll from the
 * start of the next: a glide only ever gets slower.
 */
class ScrollGlide {
  /** Pixels per millisecond, and which way. */
  private speed = 0;
  private lastEvent = -Infinity;

  private direction = 0;
  private startedAt = 0;
  /** The speed to slow down from, and since when. */
  private top = 0;
  private topAt = 0;
  private slowed = false;
  private lowest = 0;

  /** Call with every scroll event. Returns true when it is a new scroll. */
  isNew(delta: number, now: number): boolean {
    const elapsed = now - this.lastEvent;
    this.lastEvent = now;
    if (elapsed > SCROLL_PAUSE) {
      this.speed = delta / MEMORY;
      return true;
    }
    // While the page is busy, events pile up and arrive as a single big one.
    // So a delta is spread over the time it took.
    const time = Math.max(elapsed, 1);
    const kept = Math.exp(-time / MEMORY);
    this.speed = this.speed * kept + (delta / time) * (1 - kept);

    const speed = this.speed * this.direction;
    if (speed < -CRAWL) return true;

    if (speed > this.top * 1.2 && !this.slowed) {
      // The fingers are still speeding up.
      this.top = speed;
      this.topAt = now;
    } else if (speed < this.top * SLOWER) {
      this.top = speed;
      this.topAt = now;
      this.slowed = true;
    }
    this.lowest = this.slowed ? Math.min(this.lowest, speed) : speed;

    if (now - this.startedAt < REACTION) return false;
    const faster = this.slowed && speed > this.lowest * 1.5 + CRAWL / 2;
    const steady = speed > CRAWL && now - this.topAt > STEADY;
    return faster || steady;
  }

  /** What comes next belongs to the scroll so far. */
  start() {
    this.direction = Math.sign(this.speed);
    this.startedAt = this.topAt = this.lastEvent;
    this.top = this.lowest = Math.abs(this.speed);
    this.slowed = false;
  }
}

export default ScrollGlide;
