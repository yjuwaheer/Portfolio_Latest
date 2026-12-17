export type Point = [x: number, y: number];

export interface Ball {
  x: number;
  y: number;
  radius: number;
  // How fast it moves, in pixels a second.
  speedX: number;
  speedY: number;
  // How far it has turned, and how fast it turns, in radians.
  angle: number;
  spin: number;
}

// The place the balls fall into: open at the top, with something solid in it.
export interface Box {
  width: number;
  height: number;
  // The outline of what stands on the floor.
  solid: Point[];
  // They fall between this and the right edge.
  from: number;
}

// A ball that touches another one, or else a wall, the floor or the solid.
interface Contact {
  // Which two things touch, to find them again in the next step.
  name: string;
  ball: Ball;
  other?: Ball;
  // Which way the ball is pushed.
  x: number;
  y: number;
  // How far it is inside the other thing.
  depth: number;
  // How easily each of them moves.
  ease: number;
  otherEase: number;
  // How fast they bounce apart.
  bounce: number;
  // How hard they have pushed and rubbed so far.
  push: number;
  rub: number;
}

// The length of one step, in seconds.
const STEP = 1 / 120;
// The balls lie still when none of them moves this far in so many steps.
const CREEP = 1.5;
const CALM = 36;
// They are never left to fall for longer than this many steps.
const PATIENCE = 1800;

// These are next to the height of the box, so that a fall looks the same at any size.
const GRAVITY = 3.4;
const FASTEST = 4;
const SLOW = 0.03;

const GRIP = 0.4;
const BOUNCE = 0.28;

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

/**
 * Balls that fall, roll and come to lie on each other. Time goes in steps of one
 * length, so the same balls in the same box always end up in the same places.
 */
class Heap {
  readonly balls: Ball[];
  // The ball in your hand, and where you hold it.
  private held?: { ball: Ball; x: number; y: number };
  private calm = false;
  // Where the balls were, and how many steps ago.
  private before: { x: number; y: number }[] = [];
  private since = 0;
  // Time that has passed, but is too short for a step.
  private rest = 0;
  // The contacts of the step before, and the top of the solid.
  private last = new Map<string, Contact>();
  private top: number;

  constructor(private box: Box, radii: number[]) {
    this.balls = radii.map((radius) => ({
      x: 0,
      y: 0,
      radius,
      speedX: 0,
      speedY: 0,
      angle: 0,
      spin: 0,
    }));
    this.top = Math.min(...box.solid.map(([, y]) => y));
    this.lift();
  }

  get still(): boolean {
    return this.calm;
  }

  // Puts every ball back above the box, to fall again. The first one is lowest.
  lift() {
    const { width, from } = this.box;
    const apart = width - from > 900 ? 0.9 : 1.25;
    let y = -40;
    this.balls.forEach((ball, index) => {
      const room = width - from - 2 * ball.radius - 16;
      y -= ball.radius * apart;
      // Spread out without a pattern, but the same every time.
      ball.x = from + ball.radius + 8 + room * ((index * 0.618 + 0.3) % 1);
      ball.y = y;
      ball.speedX = (((index * 37) % 11) - 5) * 12;
      ball.speedY = 0;
      ball.angle = (((index * 53) % 7) - 3) * 0.09;
      ball.spin = 0;
    });
    this.drop();
    this.rest = 0;
    this.last.clear();
  }

  // Lets this much time pass, in seconds.
  advance(seconds: number) {
    this.rest += seconds;
    while (this.rest >= STEP && !this.still) {
      this.step();
      this.rest -= STEP;
    }
    if (this.still) this.rest = 0;
  }

  // Goes straight to where everything ends up.
  settle() {
    for (let i = 0; i < PATIENCE && !this.still; i++) this.step();
    this.calm = true;
    this.rest = 0;
  }

  // Where a ball is right now, between two steps.
  at({ x, y, speedX, speedY, angle, spin }: Ball) {
    const { rest } = this;
    return {
      x: x + speedX * rest,
      y: y + speedY * rest,
      angle: angle + spin * rest,
    };
  }

  hold(ball: Ball, x: number, y: number) {
    this.held = { ball, x, y };
    this.stir();
  }

  // Let go: the ball keeps its speed.
  drop() {
    this.held = undefined;
    this.stir();
  }

  private stir() {
    this.calm = false;
    this.before = [];
    this.since = 0;
  }

  private step() {
    this.pull();
    const contacts = this.findContacts();
    contacts.forEach((contact) => {
      const speed = this.speedApart(contact);
      if (speed < -0.12 * this.box.height) contact.bounce = -speed * BOUNCE;
    });
    // Things lean on each other about as hard as they did a moment ago.
    contacts.forEach((contact) => {
      const before = this.last.get(contact.name);
      if (!before) return;
      const { x, y } = contact;
      contact.push = before.push * 0.9;
      contact.rub = before.rub * 0.9;
      this.kick(contact, x * contact.push, y * contact.push, 0);
      this.kick(contact, -y * contact.rub, x * contact.rub, contact.rub);
    });
    // Every push changes the others, so a few rounds bring them in balance.
    for (let round = 0; round < 10; round++) {
      contacts.forEach((contact) => this.resolve(contact));
    }
    this.last = new Map(contacts.map((contact) => [contact.name, contact]));
    this.move(contacts);
    this.separate();

    this.since++;
    if (this.since < CALM) return;
    this.calm =
      !this.held &&
      this.balls.every(({ x, y }, index) => {
        const { before } = this;
        if (!before.length) return false;
        return Math.hypot(x - before[index].x, y - before[index].y) < CREEP;
      });
    this.before = this.balls.map(({ x, y }) => ({ x, y }));
    this.since = 0;
  }

  private pull() {
    const { box, held } = this;
    const fastest = box.height * FASTEST;
    this.balls.forEach((ball) => {
      ball.speedY += box.height * GRAVITY * STEP;
      if (held?.ball === ball) {
        ball.speedX = (held.x - ball.x) * 16;
        ball.speedY = (held.y - ball.y) * 16;
      }
      const speed = Math.hypot(ball.speedX, ball.speedY);
      if (speed > fastest) {
        ball.speedX *= fastest / speed;
        ball.speedY *= fastest / speed;
      }
      ball.spin *= 0.994;
    });
  }

  // A large ball is harder to move, and the one in your hand hardly gives way.
  private easeOf(ball: Ball) {
    return (this.held?.ball === ball ? 0.04 : 1) / ball.radius ** 2;
  }

  private findContacts(): Contact[] {
    const { balls, box } = this;
    const contacts: Contact[] = [];
    const touch = (
      name: string,
      ball: Ball,
      x: number,
      y: number,
      depth: number,
      other?: Ball
    ) =>
      contacts.push({
        name,
        ball,
        other,
        x,
        y,
        depth,
        ease: this.easeOf(ball),
        otherEase: other ? this.easeOf(other) : 0,
        bounce: 0,
        push: 0,
        rub: 0,
      });

    balls.forEach((ball, index) => {
      const { x, y, radius } = ball;
      for (let i = index + 1; i < balls.length; i++) {
        const other = balls[i];
        const distance = Math.hypot(x - other.x, y - other.y) || 1;
        const depth = radius + other.radius - distance;
        if (depth > 0) {
          touch(
            `${index} ${i}`,
            ball,
            (x - other.x) / distance,
            (y - other.y) / distance,
            depth,
            other
          );
        }
      }
      const left = radius - x;
      const right = x + radius - box.width;
      const under = y + radius - box.height;
      if (left > 0) touch(`${index} left`, ball, 1, 0, left);
      if (right > 0) touch(`${index} right`, ball, -1, 0, right);
      if (under > 0) touch(`${index} floor`, ball, 0, -1, under);
      if (y + radius < this.top) return;
      this.findEdges(ball).forEach((edge) =>
        touch(`${index} edge ${edge.part}`, ball, edge.x, edge.y, edge.depth)
      );
    });
    return contacts;
  }

  // Where a ball touches the solid. It can lean on two of its edges at once.
  private findEdges({ x, y, radius }: Ball) {
    const { solid } = this.box;
    const inside = this.isInside(x, y);
    const near: { part: number; x: number; y: number; distance: number }[] = [];
    let closest = { part: 0, x, y, distance: Infinity };

    for (let i = 1; i < solid.length; i++) {
      const [startX, startY] = solid[i - 1];
      const alongX = solid[i][0] - startX;
      const alongY = solid[i][1] - startY;
      const along = clamp(
        ((x - startX) * alongX + (y - startY) * alongY) /
          (alongX ** 2 + alongY ** 2 || 1),
        0,
        1
      );
      const point = {
        part: i,
        x: startX + alongX * along,
        y: startY + alongY * along,
        distance: 0,
      };
      point.distance = Math.hypot(x - point.x, y - point.y);
      if (point.distance < closest.distance) closest = point;
      const same = near.some(
        (other) =>
          Math.hypot(other.x - point.x, other.y - point.y) < radius * 0.3
      );
      if (point.distance > 0 && point.distance < radius && !same) {
        near.push(point);
      }
    }

    if (inside) {
      const distance = closest.distance || 1;
      return [
        {
          part: closest.part,
          x: (closest.x - x) / distance,
          y: (closest.y - y) / distance,
          depth: radius + closest.distance,
        },
      ];
    }
    return near.map((point) => ({
      part: point.part,
      x: (x - point.x) / point.distance,
      y: (y - point.y) / point.distance,
      depth: radius - point.distance,
    }));
  }

  private isInside(x: number, y: number) {
    const { solid } = this.box;
    let inside = false;
    solid.forEach(([endX, endY], index) => {
      const [startX, startY] = solid[(index || solid.length) - 1];
      const crosses = Math.min(startY, endY) <= y && Math.max(startY, endY) > y;
      const at = endX + ((startX - endX) * (y - endY)) / (startY - endY);
      if (crosses && x < at) inside = !inside;
    });
    return inside;
  }

  private speedApart({ ball, other, x, y }: Contact) {
    return (
      (ball.speedX - (other ? other.speedX : 0)) * x +
      (ball.speedY - (other ? other.speedY : 0)) * y
    );
  }

  // Pushes the two apart, and lets them rub along each other, which turns them.
  private resolve(contact: Contact) {
    const { ball, other, x, y, ease, otherEase } = contact;
    const both = ease + otherEase;

    const pushed = contact.push;
    contact.push = Math.max(
      0,
      pushed + (contact.bounce - this.speedApart(contact)) / both
    );
    const push = contact.push - pushed;
    this.kick(contact, x * push, y * push, 0);

    const slip =
      (ball.speedX - (other ? other.speedX : 0)) * -y +
      (ball.speedY - (other ? other.speedY : 0)) * x -
      ball.spin * ball.radius -
      (other ? other.spin * other.radius : 0);
    const rubbed = contact.rub;
    const most = GRIP * contact.push;
    contact.rub = clamp(rubbed - slip / (both * 3), -most, most);
    const rub = contact.rub - rubbed;
    this.kick(contact, -y * rub, x * rub, rub);
  }

  private kick(
    { ball, other, ease, otherEase }: Contact,
    x: number,
    y: number,
    turn: number
  ) {
    ball.speedX += x * ease;
    ball.speedY += y * ease;
    ball.spin -= (2 * turn * ease) / ball.radius;
    if (!other) return;
    other.speedX -= x * otherEase;
    other.speedY -= y * otherEase;
    other.spin -= (2 * turn * otherEase) / other.radius;
  }

  private move(contacts: Contact[]) {
    const { box, held } = this;
    this.balls.forEach((ball) => {
      const touching = contacts.filter(
        (contact) => contact.ball === ball || contact.other === ball
      ).length;
      if (touching && held?.ball !== ball) {
        // Between two others, a slow one comes to a stop instead of creeping on.
        const stops =
          touching > 1 &&
          Math.hypot(ball.speedX, ball.speedY) < box.height * SLOW;
        ball.speedX *= stops ? 0.3 : 0.996;
        ball.speedY *= stops ? 0.3 : 0.996;
        ball.spin *= stops ? 0.3 : 0.985;
      }
      ball.x += ball.speedX * STEP;
      ball.y += ball.speedY * STEP;
      ball.angle += ball.spin * STEP;
    });
  }

  // Eases apart what overlaps, without giving it any speed.
  private separate() {
    this.findContacts().forEach(
      ({ ball, other, x, y, depth, ease, otherEase }) => {
        const shift = (Math.max(0, depth - 0.3) * 0.4) / (ease + otherEase);
        ball.x += x * shift * ease;
        ball.y += y * shift * ease;
        if (!other) return;
        other.x -= x * shift * otherEase;
        other.y -= y * shift * otherEase;
      }
    );
  }
}

export default Heap;
