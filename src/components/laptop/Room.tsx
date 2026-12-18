import React from "react";
import { Location, NavigateFunction } from "react-router-dom";
// Components
import Icon from "./Icon";
import Keyboard, { pressKey } from "./Keyboard";
import LaptopScreen from "./LaptopScreen";
// Context
import { LaptopContext } from "../../contexts/LaptopContext";
import { useMemory } from "../../contexts/MemoryContext";
// Lib
import Computer from "../../lib/laptop/Computer";
import { clamp, px } from "../../lib/laptop/numbers";
import { NOTE_KEYS } from "../../lib/laptop/Sound";
import { cornersOn, laidOn, Stand, standIn } from "../../lib/laptop/stand";
import { prefersLessMotion } from "../../lib/motion";
// Data
import {
  ALL_SIDES,
  AT_REST,
  FROM_THE_FRONT,
  RESTING_SIDE,
  SIDES,
  sideInSheet,
} from "../../data/laptop";
// Styles
import "./room.css";

interface RoomProps {
  location: Location;
  navigate: NavigateFunction;
  children: React.ReactNode;
}

interface Props extends RoomProps {
  // The side of the laptop you see on the home page.
  side: number;
  // Whether the pictures of its other sides have arrived.
  canTurn: boolean;
}

interface State {
  // Where you are: looking at the page, at the laptop, or on the way.
  at: "page" | "coming" | "laptop" | "leaving";
  width: number;
  height: number;
}

// The laptop on the home page: where it is, and how wide.
interface Spot {
  x: number;
  y: number;
  width: number;
}

const COMING = 1150;
const LEAVING = 850;
// The share of the way in which the laptop turns to face you.
const TURNING = 0.45;
// And the one after which the page behind it has faded.
const FADING = 0.55;

const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const smooth = (t: number) => t * t * (3 - 2 * t);

const isUsed = ({ state }: Location) =>
  !!(state as { laptop?: boolean } | null)?.laptop;

const show = (element: HTMLElement, visible: boolean) => {
  element.style.visibility = visible ? "inherit" : "hidden";
};

/**
 * The room with the laptop in it. The site is what you see from where you stand.
 * When you use the laptop, you walk up to it: it turns to face you while the page
 * comes closer and fades, until its screen is the size of the window.
 *
 * Using it is a step in the history of the browser, so going back leaves it.
 * Where everything is gets written straight to the page by draw().
 */
class Room extends React.Component<Props, State> {
  private room = React.createRef<HTMLDivElement>();
  private page = React.createRef<HTMLDivElement>();
  private laptop = React.createRef<HTMLDivElement>();
  private screen = React.createRef<HTMLDivElement>();

  private computer: Computer;
  private unplug?: () => void;
  private watcher?: ResizeObserver;
  private stand: Stand;
  private standsFor = "";

  // How far along you are. 0 is at the page, 1 at the laptop.
  private way = 0;
  private from?: Spot;
  private flight = 0;
  private still = false;

  constructor(props: Props) {
    super(props);
    const { innerWidth: width, innerHeight: height } = window;
    this.stand = standIn(width, height);
    this.computer = new Computer(this.stand);
    this.computer.leave = this.leave;
    // After a reload you are still at the laptop.
    const used = isUsed(props.location);
    this.way = used ? 1 : 0;
    this.state = { at: used ? "laptop" : "page", width, height };
  }

  componentDidMount() {
    this.still = this.computer.still = prefersLessMotion();
    this.unplug = this.computer.plugIn();
    this.watcher = new ResizeObserver(this.resize);
    this.watcher.observe(this.room.current as HTMLDivElement);
    window.addEventListener("keydown", this.keydown);
    this.resize();
    this.draw();
    if (this.state.at === "laptop") this.arrive();
  }

  componentDidUpdate(_: Props, previous: State) {
    const { width, height } = this.state;
    if (previous.width !== width || previous.height !== height) {
      this.computer.fit(this.stand);
    }
    if (!this.flight) this.draw();
    this.follow();
  }

  componentWillUnmount() {
    this.watcher?.disconnect();
    window.removeEventListener("keydown", this.keydown);
    cancelAnimationFrame(this.flight);
    this.unplug?.();
  }

  private resize = () => {
    const room = this.room.current;
    if (!room) return;
    const { clientWidth: width, clientHeight: height } = room;
    const { state } = this;
    if (!width || !height) return;
    if (width === state.width && height === state.height) return;
    this.setState({ width, height });
  };

  private getStand(): Stand {
    const { width, height } = this.state;
    const key = `${width} ${height}`;
    if (this.standsFor !== key) {
      this.standsFor = key;
      this.stand = this.computer.stand = standIn(width, height);
    }
    return this.stand;
  }

  // ---- Coming closer, and going back ----

  private open = () => {
    const { location, navigate } = this.props;
    if (this.state.at !== "page" || isUsed(location)) return;
    navigate("/", { state: { stack: ["home"], laptop: true } });
  };

  private leave = () => {
    const { location, navigate } = this.props;
    if (!isUsed(location)) return;
    // The first page of a tab has nothing to go back to.
    if (window.history.state?.idx) navigate(-1);
    else navigate("/", { replace: true, state: { stack: ["home"] } });
  };

  // The address changed: go where it says, unless you are still on your way.
  private follow() {
    const used = isUsed(this.props.location);
    const { at } = this.state;
    if (used && at === "page") this.come();
    if (!used && at === "laptop") this.goBack();
  }

  // setState, done once the page shows it.
  private update(change: Pick<State, "at">): Promise<void> {
    return new Promise((done) => this.setState(change, done));
  }

  private async come() {
    this.from = undefined;
    this.way = 0;
    await this.update({ at: "coming" });
    await this.settle();
    await this.run(1, COMING);
    await this.update({ at: "laptop" });
    this.arrive();
  }

  private arrive() {
    this.computer.screen = this.screen.current;
    this.screen.current?.focus({ preventScroll: true });
    this.computer.arrive();
  }

  private async goBack() {
    this.from = undefined;
    this.computer.depart();
    await this.update({ at: "leaving" });
    await this.settle();
    await this.run(0, LEAVING);
    this.computer.screen = null;
    await this.update({ at: "page" });
    this.laptopOnPage()
      ?.querySelector("button")
      ?.focus({ preventScroll: true });
  }

  // Lets the browser draw everything once, so that it can move without a hitch.
  private async settle() {
    if (this.still) return;
    const front = new Image();
    front.src = FROM_THE_FRONT;
    await Promise.race([
      front.decode().catch(() => {}),
      new Promise((done) => window.setTimeout(done, 1500)),
    ]);
    // Unpacking a picture takes a moment, and only happens once it shows.
    const hidden = this.pictures().filter(
      ({ style }) => style.visibility === "hidden"
    );
    hidden.forEach(({ style }) => {
      style.visibility = "inherit";
      style.opacity = "0.01";
    });
    for (let frames = 0; frames < 5; frames += 1) {
      await new Promise(requestAnimationFrame);
    }
    hidden.forEach(({ style }) => {
      style.visibility = "hidden";
      style.opacity = "";
    });
  }

  private run(to: 0 | 1, duration: number): Promise<void> {
    const from = this.way;
    if (this.still) {
      this.way = to;
      this.draw();
      return Promise.resolve();
    }
    return new Promise((done) => {
      let start = 0;
      const tick = (now: number) => {
        start = start || now;
        const progress = Math.min(1, (now - start) / duration);
        this.way =
          progress === 1 ? to : from + (to - from) * easeInOut(progress);
        this.draw();
        if (progress < 1) {
          this.flight = requestAnimationFrame(tick);
        } else {
          this.flight = 0;
          done();
        }
      };
      this.flight = requestAnimationFrame(tick);
    });
  }

  // ---- Where everything is ----

  private laptopOnPage() {
    return this.page.current?.querySelector<HTMLElement>(".laptop");
  }

  // The one of all sides, the one of the laptop at rest, and the one from the front.
  private pictures(): HTMLElement[] {
    return Array.from(
      this.laptop.current?.querySelectorAll<HTMLElement>(".room-picture") || []
    );
  }

  // Where the laptop on the page is, before the page comes closer.
  private start(): Spot | undefined {
    const page = this.page.current;
    const laptop = this.laptopOnPage();
    if (!page || !laptop) return undefined;
    const moved = page.style.transform;
    page.style.transform = "none";
    const room = page.getBoundingClientRect();
    const box = laptop.getBoundingClientRect();
    page.style.transform = moved;
    return { x: box.left - room.left, y: box.top - room.top, width: box.width };
  }

  private draw() {
    const page = this.page.current;
    if (!page) return;
    if (this.state.at === "page") {
      page.style.transform = "";
      page.style.opacity = "";
      return;
    }
    const laptop = this.laptop.current;
    const screen = this.screen.current;
    if (!laptop || !screen) return;

    const { way } = this;
    const { picture } = this.getStand();
    this.from = this.from || this.start();
    const from = way < 1 && this.from ? this.from : undefined;
    let { x, y } = picture;
    if (from) {
      // It grows by the same factor all the time, and moves along with that.
      const width = from.width * (picture.width / from.width) ** way;
      const share = (width - from.width) / (picture.width - from.width);
      x = from.x + (picture.x - from.x) * share;
      y = from.y + (picture.y - from.y) * share;
      const scale = width / picture.width;
      laptop.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      const closer = width / from.width;
      page.style.transform = `translate(${x - from.x * closer}px, ${
        y - from.y * closer
      }px) scale(${closer})`;
      page.style.opacity = String(clamp(1 - way / FADING, 0, 1));
    } else {
      laptop.style.transform = `translate(${x}px, ${y}px)`;
      page.style.opacity = "0";
    }

    const side = this.turn(from ? way : 1);
    this.place(screen, side, from ? way : 1);
  }

  // Shows the side of the laptop you see by now.
  private turn(way: number): number {
    const { side, canTurn } = this.props;
    const left = clamp(1 - way / TURNING, 0, 1);
    // The short way around
    const turns = side > SIDES / 2 ? side - SIDES : side;
    let now = (Math.round(turns * left) + SIDES) % SIDES;
    if (now && !canTurn) now = RESTING_SIDE;

    const [sheet, resting, front] = this.pictures();
    show(front, !now);
    show(resting, now === RESTING_SIDE);
    show(sheet, now > 0 && now !== RESTING_SIDE);
    sheet.style.backgroundPosition = sideInSheet(now).backgroundPosition;
    return now;
  }

  // Lays the screen on that side, and flat on the page once you are there.
  private place(screen: HTMLElement, side: number, way: number) {
    const { wide, picture, screen: flat, radius } = this.getStand();
    const x = flat.x - picture.x;
    const y = flat.y - picture.y;
    const wallpaper = screen.querySelector<HTMLElement>(".os-wallpaper");
    const corners = cornersOn(side, picture.width, picture.height);
    const { style } = screen;
    style.visibility = corners ? "" : "hidden";
    if (!corners) return;

    const frame = (top: string, height: string) => {
      if (!wallpaper) return;
      wallpaper.style.top = top;
      wallpaper.style.height = height;
    };
    if (way === 1) {
      frame("", "");
      style.transform = `translate(${x}px, ${y}px)`;
      style.clipPath = "";
      return;
    }

    const amount = side
      ? 0
      : smooth(clamp((way - TURNING) / (1 - TURNING), 0, 1));
    const { width, height } = flat;
    const end = [x, y, x + width, y, x + width, y + height, x, y + height];
    const now = corners.map((value, at) => value + (end[at] - value) * amount);

    // A phone's screen is taller than the laptop's. It opens up along the way.
    const shape = side ? 1 / 1.614 : (now[7] - now[1]) / (now[2] - now[0]);
    const seen = wide ? height : Math.min(height, width * shape);
    const cut = (height - seen) / 2;
    if (cut < 0.5) {
      frame("", "");
      style.clipPath = "";
      style.transform = laidOn(width, height, now);
    } else {
      frame(px(cut), px(seen));
      style.clipPath = `inset(${px(cut)} 0 round ${px(
        18 + (radius - 18) * amount
      )})`;
      style.transform = `${laidOn(width, seen, now)} translateY(${px(-cut)})`;
    }
  }

  // ---- The keys of the laptop go down with yours ----

  private keydown = (event: KeyboardEvent) => {
    if (this.state.at !== "laptop") return;
    const { computer } = this;
    const { key } = event;
    if (!event.repeat) {
      pressKey(this.laptop.current, key);
      computer.click();
    }
    if (event.defaultPrevented) return;

    const { power, search, allApps } = computer.state;
    if (key === "Escape") {
      event.preventDefault();
      if (!computer.covered) return this.leave();
      return computer.uncover();
    }
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (power === "locked" && key !== "Tab") {
      event.preventDefault();
      return computer.unlock();
    }
    // Typing on the desktop itself opens Search.
    const onDesktop = document.activeElement === this.screen.current;
    const typing = key.length === 1 && /\S/.test(key);
    if (power === "on" && onDesktop && typing && search === undefined && !allApps) {
      event.preventDefault();
      return computer.find(key);
    }
    const note = NOTE_KEYS.indexOf(key.toLowerCase());
    const playing = computer.first()?.id === "beats" && key.length === 1;
    if (playing && note >= 0 && !event.repeat) computer.note(note);
  };

  render() {
    const { at } = this.state;
    const { computer } = this;
    const stand = this.getStand();
    const { wide, picture, screen, radius } = stand;
    const away = at !== "page";
    const used = at === "laptop";

    return (
      <LaptopContext.Provider
        value={{ computer, stand, away, open: this.open }}
      >
        <div ref={this.room} className="room">
          <div
            ref={this.page}
            className="room-page"
            data-away={away ? "" : undefined}
            aria-hidden={away ? true : undefined}
            inert={away ? "" : undefined}
          >
            {this.props.children}
          </div>
          {away && (
            <div
              className="room-stage"
              data-phone={wide ? undefined : ""}
              data-flying={used ? undefined : ""}
              inert={used ? undefined : ""}
            >
              <div
                ref={this.laptop}
                className="room-laptop"
                style={{ width: picture.width, height: picture.height }}
              >
                <span
                  className="room-picture"
                  style={{
                    backgroundImage: `url(${ALL_SIDES})`,
                    backgroundSize: sideInSheet(0).backgroundSize,
                  }}
                />
                <span
                  className="room-picture"
                  style={{ backgroundImage: `url(${AT_REST})` }}
                />
                <span
                  className="room-picture"
                  style={{ backgroundImage: `url(${FROM_THE_FRONT})` }}
                />
                {used && wide && (
                  <Keyboard width={picture.width} height={picture.height} />
                )}
                <div
                  ref={this.screen}
                  className="laptop-screen"
                  role="application"
                  aria-label="The laptop"
                  tabIndex={-1}
                  style={{
                    width: screen.width,
                    height: screen.height,
                    borderRadius: radius,
                  }}
                >
                  <LaptopScreen
                    computer={computer}
                    wide={wide}
                    width={screen.width}
                    height={screen.height}
                  />
                </div>
              </div>
              {used && wide && (
                <button
                  type="button"
                  className="room-back"
                  aria-label="Back, leave the laptop"
                  onClick={this.leave}
                >
                  <Icon name="back" thickness={2.6} />
                  Back
                </button>
              )}
            </div>
          )}
        </div>
      </LaptopContext.Provider>
    );
  }
}

// The same room, which knows how the laptop on the home page was left.
const RoomWithLaptop = (props: RoomProps) => {
  const [side] = useMemory("laptop", RESTING_SIDE);
  const [canTurn] = useMemory("laptop sides", false);
  return <Room {...props} side={side} canTurn={canTurn} />;
};

export default RoomWithLaptop;
