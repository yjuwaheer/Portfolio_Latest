import React from "react";
// Components
import Window from "../site/Window";
// Context
import { ISiteContext, SiteContext } from "../../contexts/SiteContext";
// Lib
import { Ball } from "../../lib/Heap";
import { FALLING, Pile as PileOfWindows } from "../../lib/pile";

interface Props {
  site: ISiteContext;
  pile: PileOfWindows;
  // Nothing falls, and nothing can be thrown.
  still: boolean;
  // Their page fills the screen, and the camera stands still.
  active: boolean;
}

// How large a window is next to its ball, which has the ring around it as well.
const WITHOUT_RING = 2 / 1.13;
// Moving less far than this is still a press.
const PRESS = 7;

/**
 * The 404, and a window to every page of the site, which fall down beside it.
 * Where they are is written straight to the page while they move.
 */
class Pile extends React.Component<Props> {
  private root = React.createRef<HTMLDivElement>();
  private frame = 0;
  // They fall once, and then lie there until you throw them.
  private fallen = false;

  private grip?: {
    ball: Ball;
    // Where you took it, and how far that is from its middle.
    startX: number;
    startY: number;
    awayX: number;
    awayY: number;
    moved: boolean;
  };
  // The click that ends a throw should not press the window.
  private thrown = false;
  // The window that is pointed at.
  private over?: string;

  componentDidMount() {
    this.show();
  }

  componentDidUpdate() {
    this.show();
  }

  componentWillUnmount() {
    cancelAnimationFrame(this.frame);
  }

  private show() {
    const { pile, still, active } = this.props;
    if (!this.fallen && !still) pile.heap.lift();
    this.draw();
    if (active && !pile.heap.still) this.roll();
    if (!active) this.stop();
  }

  private draw() {
    const { heap } = this.props.pile;
    const { children } = this.root.current as HTMLDivElement;
    heap.balls.forEach((ball, index) => {
      const { x, y, angle } = heap.at(ball);
      const middle = (ball.radius * WITHOUT_RING) / 2;
      (children[index] as HTMLElement).style.transform = `translate(${(
        x - middle
      ).toFixed(2)}px, ${(y - middle).toFixed(2)}px) rotate(${angle.toFixed(
        4
      )}rad)`;
    });
  }

  private roll() {
    if (this.frame) return;
    let last = 0;
    const tick = (now: number) => {
      const { heap } = this.props.pile;
      this.fallen = true;
      heap.advance(last ? Math.min(0.1, (now - last) / 1000) : 0);
      last = now;
      this.draw();
      if (!heap.still) {
        this.frame = requestAnimationFrame(tick);
        return;
      }
      this.frame = 0;
      if (this.over) this.props.site.peek(this.over);
    };
    this.frame = requestAnimationFrame(tick);
  }

  private stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  // ---- Looking inside, once they lie still ----

  private peek = (id: string) => {
    this.over = id;
    if (this.props.pile.heap.still && !this.grip) this.props.site.peek(id);
  };

  private unpeek = () => {
    this.over = undefined;
    this.props.site.unpeek();
  };

  // ---- Throwing them ----

  // Where the pointer is on the page.
  private spot(event: React.PointerEvent) {
    const page = (this.root.current as HTMLElement).getBoundingClientRect();
    return { x: event.clientX - page.left, y: event.clientY - page.top };
  }

  private take = (event: React.PointerEvent, ball: Ball) => {
    this.thrown = false;
    if (this.props.still || event.button || this.grip) return;
    // It may get away from the pointer.
    (event.target as Element).setPointerCapture(event.pointerId);
    const { x, y } = this.spot(event);
    this.grip = {
      ball,
      startX: x,
      startY: y,
      awayX: ball.x - x,
      awayY: ball.y - y,
      moved: false,
    };
  };

  private drag = (event: React.PointerEvent) => {
    const { grip } = this;
    if (!grip) return;
    const { x, y } = this.spot(event);
    if (!grip.moved) {
      if (Math.hypot(x - grip.startX, y - grip.startY) < PRESS) return;
      grip.moved = true;
      this.props.site.shut();
    }
    this.props.pile.heap.hold(grip.ball, x + grip.awayX, y + grip.awayY);
    this.roll();
  };

  private letGo = () => {
    const { grip } = this;
    this.grip = undefined;
    if (!grip?.moved) return;
    this.props.pile.heap.drop();
    this.thrown = true;
    window.setTimeout(() => {
      this.thrown = false;
    }, 60);
  };

  private press = (event: React.MouseEvent) => {
    if (!this.thrown) return;
    event.preventDefault();
    event.stopPropagation();
  };

  render() {
    const { site, pile } = this.props;

    return (
      <SiteContext.Provider
        value={{ ...site, peek: this.peek, unpeek: this.unpeek }}
      >
        <h1
          // The foot of a line without height is .33em below its top. The rest of
          // it is cut off, or a phone could scroll past the floor.
          className="display pointer-events-none absolute h-[0.7em] overflow-hidden whitespace-nowrap pt-[0.37em] pr-[0.1em] leading-[0]"
          style={{
            left: pile.left,
            top: pile.height - 0.7 * pile.digits,
            fontSize: pile.digits,
          }}
        >
          404
        </h1>
        <div
          ref={this.root}
          role="group"
          aria-label="Every page of the site"
          className="pointer-events-none absolute inset-x-0 top-0"
          style={{ height: pile.height }}
        >
          {FALLING.map(({ id }, index) => {
            const ball = pile.heap.balls[index];
            return (
              <div
                key={id}
                data-own-touch
                className="ball"
                style={{ fontSize: ball.radius * WITHOUT_RING }}
                onPointerDown={(event) => this.take(event, ball)}
                onPointerMove={this.drag}
                onPointerUp={this.letGo}
                onPointerCancel={this.letGo}
                onClickCapture={this.press}
              >
                <Window to={id} main={id === "home"} />
              </div>
            );
          })}
        </div>
      </SiteContext.Provider>
    );
  }
}

export default Pile;
