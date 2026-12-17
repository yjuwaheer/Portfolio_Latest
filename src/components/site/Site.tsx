import React from "react";
import {
  Location,
  NavigateFunction,
  NavigationType,
} from "react-router-dom";
// Components
import Header from "./Header";
import Footer from "./Footer";
import Plate from "./Plate";
// Context
import { ISiteContext, SiteContext } from "../../contexts/SiteContext";
// Data
import { INK } from "../../data/site";
import { colorOf } from "../../data/windows";
// Lib
import { getLayout, Layout } from "../../lib/layout";
import { prefersLessMotion } from "../../lib/motion";
import { pathOf, sameStack, Stack, stackFrom, titleOf } from "../../lib/routes";
import ScrollGlide, { SCROLL_PAUSE } from "../../lib/ScrollGlide";
import TextFitter, { DISPLAY_FONT } from "../../lib/TextFitter";

interface Props {
  location: Location;
  // How we got to this address. "POP" is the browser going back or forward.
  arrival: NavigationType;
  navigate: NavigateFunction;
}

interface State {
  // The pages on screen, each one inside a window of the one before.
  stack: Stack;
  // The last page in the stack is only being looked at, not entered.
  peeking: boolean;
  // The camera is on its way somewhere.
  flying: boolean;
  // Which page in the stack the header and footer speak for.
  current: number;
  width: number;
  height: number;
  hint: string;
}

// Where a window sits on its page, and how the page inside lines up with it.
interface Hole {
  // The window's size next to the page inside it.
  scale: number;
  radius: number;
  centerX: number;
  centerY: number;
  // The corner of the page inside.
  left: number;
  top: number;
  // The one point that stays put while zooming in.
  fixedX: number;
  fixedY: number;
}

interface Placement {
  scale: number;
  x: number;
  y: number;
  visible: boolean;
  // How much bigger than its window a page is, while held open.
  swell: number;
}

const AT_REST: Placement = { scale: 1, x: 0, y: 0, visible: false, swell: 1 };

// What has its own use for a swipe, a scroll or the arrow keys.
const TYPING = "input, textarea";
const OWN_TOUCH = `[data-own-scroll], [data-own-touch], ${TYPING}`;
const OWN_WHEEL = '[data-own-scroll="down"], textarea';

// Whether the wheel is for what it is over. An open app keeps it in any case.
const scrollsByItself = (target: Element): boolean => {
  if (target.tagName === "IFRAME") return true;
  const list = target.closest(OWN_WHEEL);
  if (!list) return false;
  if (list.scrollHeight > list.clientHeight + 1) return true;
  return !!list.parentElement && scrollsByItself(list.parentElement);
};

// How far these keys scroll a page, next to the height of the screen.
const SCROLL_KEYS: Record<string, number> = {
  ArrowUp: -0.12,
  ArrowDown: 0.12,
  PageUp: -0.88,
  PageDown: 0.88,
};

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

/**
 * The whole site is one picture you zoom into. Every page is a circle that sits
 * inside a window of the page before it, and the camera moves in and out.
 *
 * React decides which pages exist. Where they are is written straight to the
 * page by draw(), sixty times a second while the camera moves.
 *
 * On a wide screen every page fits, and scrolling moves the camera. On a phone
 * the pages scroll, and only pressing a window, a link or a dot moves it.
 */
class Site extends React.Component<Props, State> {
  private root = React.createRef<HTMLDivElement>();
  private fitter = new TextFitter();
  private layout?: Layout;
  private watcher?: ResizeObserver;

  // Where the camera is. 0 is the outermost page, each whole step is one window in.
  private depth: number;
  // How far a window is held open, from 0 to 1.
  private opening = 0;
  private holes: Record<number, Hole> = {};

  private reducedMotion = false;
  // An animation is running, so anything else has to wait.
  private busy = false;
  // The address changed while busy, and still has to be followed.
  private behind = false;
  // Keep the keyboard focus on the page when the page changes.
  private refocus = false;

  // Moving the camera by hand
  private from?: number;
  private reach?: number;
  // The page changed, and what is left of that scroll or swipe should not change it again.
  private locked = false;
  private glide = new ScrollGlide();
  private pointer?: { x: number; y: number };
  // The last thing that pointed at the page was a finger.
  private byTouch = false;
  private touch?: { id: number; y: number };
  private dragged = false;

  private flight = 0;
  private opener = 0;
  private restTimer = 0;
  private closeTimer = 0;
  private fontTimer = 0;

  constructor(props: Props) {
    super(props);
    const stack = stackFrom(props.location);
    this.depth = stack.length - 1;
    this.state = {
      stack,
      peeking: false,
      flying: false,
      current: this.depth,
      width: window.innerWidth,
      height: window.innerHeight,
      hint: "",
    };
  }

  componentDidMount() {
    const root = this.root.current as HTMLDivElement;
    this.reducedMotion = prefersLessMotion();

    this.watcher = new ResizeObserver(this.resize);
    this.watcher.observe(root);
    root.addEventListener("wheel", this.wheel, { passive: false });
    root.addEventListener("scroll", this.scrolled, true);
    root.addEventListener("pointerover", this.pointed, true);
    window.addEventListener("keydown", this.keydown);

    // The type is fitted to the page, so it is measured again in the real font.
    if (document.fonts) {
      document.fonts.addEventListener("loadingdone", this.remeasure);
      document.fonts
        .load(DISPLAY_FONT)
        .then((fonts) => fonts.length && this.remeasure())
        .catch(() => {});
      this.fontTimer = window.setTimeout(() => this.remeasure(), 2500);
    }

    this.resize();
    this.draw();
    this.setTitle();
  }

  componentDidUpdate(previous: Props) {
    this.draw();
    const { location, arrival } = this.props;
    if (previous.location !== location && arrival === "POP") this.follow();
  }

  componentWillUnmount() {
    this.watcher?.disconnect();
    const root = this.root.current;
    root?.removeEventListener("wheel", this.wheel);
    root?.removeEventListener("scroll", this.scrolled, true);
    root?.removeEventListener("pointerover", this.pointed, true);
    window.removeEventListener("keydown", this.keydown);
    document.fonts?.removeEventListener("loadingdone", this.remeasure);
    cancelAnimationFrame(this.flight);
    cancelAnimationFrame(this.opener);
    [this.restTimer, this.closeTimer, this.fontTimer].forEach((timer) =>
      window.clearTimeout(timer)
    );
    this.fitter.remove();
  }

  // ---- Sizes ----

  private resize = () => {
    const root = this.root.current;
    if (!root) return;
    const { clientWidth: width, clientHeight: height } = root;
    const { state } = this;
    if (!width || !height) return;
    if (width === state.width && height === state.height) return;
    this.holes = {};
    this.setState({ width, height });
  };

  private remeasure = (event?: Event) => {
    // The apps bring fonts of their own, which change nothing about the site.
    const arrived = (event as FontFaceSetLoadEvent | undefined)?.fontfaces;
    const ours = ({ family }: FontFace) =>
      DISPLAY_FONT.includes(family.replace(/"/g, ""));
    if (arrived && !arrived.some(ours)) return;
    window.clearTimeout(this.fontTimer);
    if (!this.root.current) return;
    this.fitter.reset();
    this.layout = undefined;
    this.holes = {};
    this.forceUpdate();
  };

  private getLayout(): Layout {
    const { width, height } = this.state;
    if (this.layout?.width !== width || this.layout.height !== height) {
      this.layout = getLayout(width, height, this.fitter);
    }
    return this.layout as Layout;
  }

  // Every page is a circle just big enough to cover the screen.
  private radius() {
    return (Math.hypot(this.state.width, this.state.height) / 2) * 1.02;
  }

  // ---- Placing the pages ----

  private plate(index: number) {
    return this.root.current?.querySelector<HTMLElement>(
      `[data-plate="${index}"]`
    );
  }

  // A page can have two windows to the same place. Then it is the one you see.
  private windowTo(index: number, id: string) {
    const all = Array.from(
      this.plate(index)?.querySelectorAll<HTMLElement>(
        `.window[data-to="${id}"]`
      ) || []
    );
    return all.find((opening) => this.inSight(opening)) || all[0];
  }

  private inSight(opening: HTMLElement) {
    const { top, bottom } = opening.getBoundingClientRect();
    return top >= 0 && bottom <= this.state.height;
  }

  // Scrolls the pages from one to another to the window the camera goes through.
  private reveal(from: number, to: number) {
    if (this.getLayout().wide) return;
    for (let index = from; index < to; index++) {
      const opening = this.windowTo(index, this.state.stack[index + 1]);
      const face = opening?.closest(".face");
      if (!opening || !face || this.inSight(opening)) continue;
      const { top, height } = opening.getBoundingClientRect();
      face.scrollTop += top + height / 2 - this.state.height / 2;
      delete this.holes[index];
    }
  }

  // The window that leads from one page in the stack to the next.
  private hole(index: number): Hole | undefined {
    if (this.holes[index]) return this.holes[index];
    const opening = this.windowTo(index, this.state.stack[index + 1]);
    const face = this.plate(index)?.querySelector(".face");
    if (!opening || !face) return undefined;

    const { width, height } = this.state;
    const page = face.getBoundingClientRect();
    const box = opening.getBoundingClientRect();
    const zoom = page.width / width || 1;
    const radius = parseFloat(getComputedStyle(opening).width) / 2;
    const scale = radius / this.radius();
    const centerX = (box.left + box.width / 2 - page.left) / zoom;
    const centerY = (box.top + box.height / 2 - page.top) / zoom;
    const left = centerX - (scale * width) / 2;
    const top = centerY - (scale * height) / 2;

    this.holes[index] = {
      scale,
      radius,
      centerX,
      centerY,
      left,
      top,
      fixedX: left / (1 - scale),
      fixedY: top / (1 - scale),
    };
    return this.holes[index];
  }

  private place(index: number): Placement {
    const { stack, width, height } = this.state;
    const last = stack.length - 1;
    const depth = clamp(this.depth, 0, last);
    const outer = Math.floor(depth);
    const progress = depth - outer;
    const open = this.opening > 0 && outer < last;

    if (progress < 1e-4 && !open) return { ...AT_REST, visible: index === outer };
    if (index !== outer && index !== outer + 1) return AT_REST;
    const hole = this.hole(outer);
    if (!hole) return { ...AT_REST, visible: index === outer };

    const zoom = hole.scale ** -progress;
    const driftX = hole.fixedX * (1 - zoom);
    const driftY = hole.fixedY * (1 - zoom);
    if (index === outer) {
      return { scale: zoom, x: driftX, y: driftY, visible: true, swell: 1 };
    }

    const inner: Placement = {
      scale: zoom * hole.scale,
      x: zoom * hole.left + driftX,
      y: zoom * hole.top + driftY,
      visible: true,
      swell: 1,
    };
    if (!open) return inner;

    // Held open, the page inside grows to a lens that stays clear of the edges.
    const amount = this.opening * (1 - progress);
    const lens = Math.max(Math.min(width, height) * 0.235, hole.radius);
    const edge = lens + 14;
    const swell = (lens / hole.radius) ** amount;
    const scale = inner.scale * swell;
    const shiftX = clamp(hole.centerX, edge, width - edge) - hole.centerX;
    const shiftY =
      clamp(hole.centerY, edge + 56, height - edge - 10) - hole.centerY;
    return {
      scale,
      x: inner.x + ((inner.scale - scale) * width) / 2 + shiftX * amount,
      y: inner.y + ((inner.scale - scale) * height) / 2 + shiftY * amount,
      visible: true,
      swell,
    };
  }

  private draw() {
    const { stack, width, height, current } = this.state;
    const radius = this.radius();

    stack.forEach((_, index) => {
      const plate = this.plate(index);
      if (!plate) return;
      const { scale, x, y, visible, swell } = this.place(index);
      const left = x + scale * (width / 2 - radius);
      const top = y + scale * (height / 2 - radius);
      plate.style.transform = `translate(${left.toFixed(3)}px, ${top.toFixed(
        3
      )}px) scale(${scale.toFixed(6)})`;
      plate.style.visibility = visible ? "visible" : "hidden";
      plate.style.boxShadow = `0 0 0 ${((0.12 * radius) / swell).toFixed(
        1
      )}px ${INK}`;
      plate.classList.toggle("deep", scale > 6);

      // From far away a page looks like its window, with the picture still in it.
      const cover = plate.querySelector<HTMLElement>(".cover");
      if (cover) {
        // A large window keeps its picture as well, until it opens.
        const far = Math.max(64, this.holes[index - 1]?.radius || 0);
        const covered =
          index === 0 || scale >= 1
            ? 0
            : clamp((far + 66 - scale * radius) / 66, 0, 1) *
              (far > 64 ? 1 - this.opening : 1);
        cover.style.opacity = String(covered);
        cover.style.visibility = covered ? "visible" : "hidden";
      }
    });

    const depth = clamp(this.depth, 0, stack.length - 1);
    const nearest =
      depth % 1 > 0.8 ? Math.ceil(depth) : Math.floor(depth);
    if (nearest !== current) this.setState({ current: nearest });
  }

  // ---- Moving the camera ----

  // setState, done once the page shows it.
  private update(
    change: Partial<State> | ((state: State) => Partial<State>)
  ): Promise<void> {
    return new Promise((done) => this.setState(change as State, done));
  }

  private run(to: number, duration: number): Promise<void> {
    cancelAnimationFrame(this.flight);
    window.clearTimeout(this.restTimer);
    const from = this.depth;
    if (this.reducedMotion || Math.abs(to - from) < 1e-3) {
      this.depth = to;
      this.draw();
      return Promise.resolve();
    }
    return new Promise((done) => {
      let start = 0;
      const tick = (now: number) => {
        start = start || now;
        const progress = Math.min(1, (now - start) / duration);
        this.depth =
          progress === 1 ? to : from + (to - from) * easeInOut(progress);
        this.draw();
        if (progress < 1) this.flight = requestAnimationFrame(tick);
        else done();
      };
      this.flight = requestAnimationFrame(tick);
    });
  }

  // The pages from the outermost to the one that fills the screen.
  private here(): Stack {
    return this.state.stack.slice(0, Math.round(this.depth) + 1);
  }

  private takeOff() {
    this.busy = true;
    this.refocus = !!this.root.current?.contains(document.activeElement);
  }

  /**
   * Arrive: forget what lies deeper, and start again from the top when we are
   * home. A stop along the way to somewhere else stays out of the history.
   */
  private async land(passing = false) {
    let stack = this.here();
    if (stack[stack.length - 1] === "home") stack = ["home"];
    this.depth = stack.length - 1;
    this.holes = {};
    this.opening = 0;
    this.busy = false;
    await this.update({
      stack,
      peeking: false,
      flying: false,
      current: this.depth,
    });
    this.setTitle();
    if (this.refocus) this.plate(this.depth)?.focus({ preventScroll: true });

    if (this.behind) {
      this.behind = false;
      this.follow();
    } else if (!passing && !sameStack(stack, stackFrom(this.props.location))) {
      this.props.navigate(pathOf(stack[stack.length - 1]), {
        state: { stack },
      });
    }
  }

  private setTitle() {
    const id = this.here()[this.here().length - 1];
    document.title =
      id === "home" ? "Yudish Juwaheer" : `${titleOf(id)} - Yudish Juwaheer`;
  }

  // Zoom through a window on the page that fills the screen.
  private enter = async (id: string, passing = false) => {
    if (this.busy || this.dragged) return;
    this.takeOff();
    const at = Math.round(this.depth);
    const { stack, peeking } = this.state;
    if (peeking && stack[at + 1] === id) {
      await this.update({ flying: true, peeking: false, hint: "" });
    } else {
      this.opening = 0;
      delete this.holes[at];
      await this.update({
        stack: [...stack.slice(0, at + 1), id],
        flying: true,
        peeking: false,
        hint: "",
      });
    }
    this.reveal(at, at + 1);
    await this.run(at + 1, 1050);
    await this.land(passing);
  };

  // Come back out to a page we went through.
  private out = async (to: number, passing = false) => {
    if (this.busy) return;
    this.takeOff();
    this.opening = 0;
    await this.update({
      stack: this.here(),
      flying: true,
      peeking: false,
      hint: "",
    });
    this.reveal(to, this.state.stack.length - 1);
    await this.run(to, 560 + 360 * Math.abs(this.depth - to));
    await this.land(passing);
  };

  private goTo = async (id: string): Promise<void> => {
    if (this.busy || this.dragged) return;
    const stack = this.here();
    const at = stack.length - 1;
    const seen = stack.lastIndexOf(id);
    if (seen === at) return;
    if (seen >= 0) return this.out(seen);

    // Back out to the nearest page with a window to it.
    let nearest = at;
    while (nearest >= 0 && !this.windowTo(nearest, id)) nearest--;
    if (nearest < 0) {
      // Only the page for a wrong address has no home around it.
      await this.enter("home", true);
      return this.goTo(id);
    }
    if (nearest < at) await this.out(nearest, true);
    return this.enter(id);
  };

  // The browser went back or forward: take the camera to that address.
  private follow() {
    const target = stackFrom(this.props.location);
    const here = this.here();
    if (this.busy || this.from !== undefined) {
      this.behind = true;
      return;
    }
    if (!sameStack(target, here)) this.travel(here, target);
  }

  private async travel(here: Stack, target: Stack) {
    let shared = 0;
    while (shared < here.length && here[shared] === target[shared]) shared++;

    if (!shared) {
      this.takeOff();
      this.depth = target.length - 1;
      await this.update({ stack: target, hint: "" });
      return this.land();
    }
    if (shared < here.length) await this.out(shared - 1, true);
    if (shared < target.length) {
      this.takeOff();
      this.opening = 0;
      this.holes = {};
      await this.update({
        stack: target,
        flying: true,
        peeking: false,
        hint: "",
      });
      this.reveal(shared - 1, target.length - 1);
      const steps = target.length - shared;
      await this.run(target.length - 1, Math.min(1050 + 300 * (steps - 1), 1800));
      await this.land();
    }
  }

  // ---- Looking inside without going in ----

  private peek = (id: string) => {
    if (this.busy || this.state.flying || this.from !== undefined || this.touch)
      return;
    // Touching a window there may be the start of a scroll.
    if (this.byTouch && !this.getLayout().wide) return;
    window.clearTimeout(this.closeTimer);
    const at = Math.round(this.depth);
    const { stack, peeking } = this.state;
    if (!this.windowTo(at, id)) return;
    if (peeking && stack[at + 1] === id) return this.hold(1);

    this.opening = 0;
    delete this.holes[at];
    this.setState(
      { stack: [...stack.slice(0, at + 1), id], peeking: true },
      () => this.hold(1)
    );
  };

  private unpeek = () => {
    if (!this.state.peeking) return;
    window.clearTimeout(this.closeTimer);
    this.closeTimer = window.setTimeout(() => this.hold(0), 60);
  };

  // Close the window at once, because it is about to move.
  private shut = () => {
    if (!this.state.peeking || this.busy) return;
    window.clearTimeout(this.closeTimer);
    cancelAnimationFrame(this.opener);
    this.opening = 0;
    this.setState({ stack: this.here(), peeking: false });
  };

  private hold(to: 0 | 1) {
    cancelAnimationFrame(this.opener);
    const from = this.opening;
    const close = () => {
      if (!this.state.peeking || this.busy) return;
      this.setState({ stack: this.here(), peeking: false });
    };
    if (this.reducedMotion) {
      this.opening = to;
      this.draw();
      if (!to) close();
      return;
    }
    let start = 0;
    const tick = (now: number) => {
      if (this.busy || !this.state.peeking) return;
      start = start || now;
      const progress = Math.min(1, (now - start) / (to ? 300 : 180));
      this.opening = from + (to - from) * (1 - (1 - progress) ** 3);
      this.draw();
      if (progress < 1) this.opener = requestAnimationFrame(tick);
      else if (!to) close();
    };
    this.opener = requestAnimationFrame(tick);
  }

  private pointed = (event: PointerEvent) => {
    this.byTouch = event.pointerType === "touch";
  };

  // The windows of a page move along when it scrolls.
  private scrolled = (event: Event) => {
    if (this.busy || !(event.target as Element).matches(".face")) return;
    this.holes = {};
    if (this.state.peeking) this.draw();
  };

  // ---- Scrolling, pinching and swiping move the camera by hand ----

  // The window to head for: the one near the pointer, or else the main one.
  private aim(): string | undefined {
    const { stack, peeking } = this.state;
    if (peeking) return stack[stack.length - 1];
    const plate = this.plate(Math.round(this.depth));
    if (!plate) return undefined;

    let best = plate.querySelector<HTMLElement>(".window[data-main]");
    let reach = this.touch ? 60 : 170;
    const { pointer } = this;
    if (pointer) {
      plate
        .querySelectorAll<HTMLElement>(".window[data-to]")
        .forEach((opening) => {
          const box = opening.getBoundingClientRect();
          const distance = Math.hypot(
            box.left + box.width / 2 - pointer.x,
            box.top + box.height / 2 - pointer.y
          );
          if (distance < reach) {
            reach = distance;
            best = opening;
          }
        });
    }
    return best?.dataset.to;
  }

  private nudge(amount: number) {
    if (this.busy || this.locked) return;
    const { stack, peeking } = this.state;
    if (this.from === undefined) {
      const settled = Math.abs(this.depth - Math.round(this.depth)) < 0.01;
      this.from = settled ? Math.round(this.depth) : Math.floor(this.depth);
    }
    const at = this.from;
    const deepest = stack.length - 1 - (peeking ? 1 : 0);

    if (amount > 0 && deepest === at) {
      const id = this.aim();
      if (!id) {
        this.from = undefined;
        return;
      }
      if (peeking) {
        this.setState({ flying: true, peeking: false });
      } else {
        delete this.holes[at];
        this.setState({ stack: [...stack.slice(0, at + 1), id], flying: true });
      }
      this.reach = at + 1;
    }

    const limit = this.reach === at + 1 ? at + 1 : Math.max(deepest, at);
    this.depth = clamp(
      this.depth + amount,
      Math.max(0, at - 1),
      Math.min(limit, at + 1)
    );
    this.draw();
    if (Math.abs(this.depth - at) >= 1) {
      this.locked = true;
      this.glide.start();
      this.from = undefined;
      this.reach = undefined;
      this.takeOff();
      this.land();
    }
  }

  // Let go: carry on to the next page, or fall back to this one.
  private async settle() {
    this.locked = false;
    if (this.busy || this.from === undefined) return;
    const at = this.from;
    const moved = this.depth - at;
    const to = Math.abs(moved) > 0.16 ? at + Math.sign(moved) : at;
    this.from = undefined;
    this.reach = undefined;
    this.takeOff();
    await this.run(to, 260 + 620 * Math.abs(to - this.depth));
    await this.land();
  }

  private wheel = (event: WheelEvent) => {
    if (!this.getLayout().wide) return;
    if (!event.ctrlKey && scrollsByItself(event.target as Element)) return;
    event.preventDefault();
    this.pointer = { x: event.clientX, y: event.clientY };
    const lines = event.deltaMode === 1 ? 30 : 1;
    const delta = (event.ctrlKey ? -event.deltaY * 6 : event.deltaY) * lines;
    if (this.glide.isNew(delta, event.timeStamp)) this.locked = false;
    if (!this.busy) this.nudge(clamp(delta, -160, 160) * 0.0011);
    window.clearTimeout(this.restTimer);
    this.restTimer = window.setTimeout(() => this.settle(), SCROLL_PAUSE);
  };

  private pointerDown = (event: React.PointerEvent) => {
    this.dragged = false;
    if (event.pointerType !== "touch" || !this.getLayout().wide) return;
    if ((event.target as Element).closest(OWN_TOUCH)) return;
    this.touch = { id: event.pointerId, y: event.clientY };
    this.pointer = { x: event.clientX, y: event.clientY };
  };

  private pointerMove = (event: React.PointerEvent) => {
    if (event.pointerType !== "touch") {
      this.pointer = { x: event.clientX, y: event.clientY };
      return;
    }
    const { touch } = this;
    if (!touch || touch.id !== event.pointerId) return;
    const distance = touch.y - event.clientY;
    if (!this.dragged && Math.abs(distance) < 12) return;
    this.dragged = true;
    this.nudge(distance / (this.state.height * 0.62));
    touch.y = event.clientY;
  };

  private pointerUp = () => {
    if (!this.touch) return;
    this.touch = undefined;
    if (!this.dragged) return;
    this.settle();
    // The click that ends a swipe should not press what is under the finger.
    window.setTimeout(() => {
      this.dragged = false;
    }, 60);
  };

  private keydown = (event: KeyboardEvent) => {
    if (event.metaKey || event.altKey || event.ctrlKey) return;
    // Somebody is using the laptop.
    if (this.root.current?.closest("[inert]")) return;
    const typing = (event.target as Element).closest?.(TYPING);
    if (typing && event.key !== "Escape") return;
    const at = Math.round(this.depth);
    if (!this.getLayout().wide && event.key !== "Escape") {
      // With the focus on the page as a whole, these would scroll nothing.
      const plate = this.plate(at);
      const face = plate?.querySelector(".face");
      const whole = [plate, document.body].includes(event.target as HTMLElement);
      if (!face || !whole || !(event.key in SCROLL_KEYS)) return;
      event.preventDefault();
      face.scrollTop += SCROLL_KEYS[event.key] * this.state.height;
    } else if (["Escape", "ArrowUp", "PageUp"].includes(event.key)) {
      event.preventDefault();
      if (at) this.out(at - 1);
    } else if (["ArrowDown", "PageDown"].includes(event.key)) {
      event.preventDefault();
      const main = this.plate(at)?.querySelector<HTMLElement>(
        ".window[data-main]"
      );
      if (main?.dataset.to) this.enter(main.dataset.to);
    }
  };

  private setHint = (hint: string) => {
    if (hint !== this.state.hint) this.setState({ hint });
  };

  render() {
    const { stack, peeking, flying, current, hint } = this.state;
    const layout = this.getLayout();
    const { wide } = layout;
    const last = stack.length - 1 - (peeking ? 1 : 0);
    const at = clamp(Math.round(this.depth), 0, last);
    const page = stack[clamp(current, 0, last)];
    const site: ISiteContext = {
      layout,
      hint,
      setHint: this.setHint,
      enter: this.enter,
      goTo: this.goTo,
      peek: this.peek,
      unpeek: this.unpeek,
      shut: this.shut,
    };

    return (
      <SiteContext.Provider value={site}>
        <div
          ref={this.root}
          className={`site ${flying ? "flying" : ""}`}
          style={{
            backgroundColor: colorOf(stack[0]),
            touchAction: wide ? "none" : undefined,
          }}
          onPointerDown={this.pointerDown}
          onPointerMove={this.pointerMove}
          onPointerUp={this.pointerUp}
          onPointerCancel={this.pointerUp}
        >
          {stack.map((id, index) => (
            <Plate
              key={`${index} ${id}`}
              id={id}
              index={index}
              radius={this.radius()}
              active={index === at && !flying}
              stack={stack.slice(0, index + 1)}
              onOut={this.out}
            />
          ))}
          {wide && (
            <>
              <Header page={page} />
              <Footer
                page={page}
                stack={stack.slice(0, last + 1)}
                at={at}
                onOut={this.out}
              />
            </>
          )}
        </div>
      </SiteContext.Provider>
    );
  }
}

export default Site;
