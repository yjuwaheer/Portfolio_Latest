import { SCREENS } from "../../data/laptop";
import { px } from "./numbers";

// The height of the laptop's picture next to its width.
const RATIO = 11 / 12;
// How much of the picture the laptop itself takes up, from the top of its lid.
const LID = 0.0925;
const ALL = 0.7348;

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

// The laptop while you use it.
export interface Stand {
  // Whether there is room for windows beside each other. If not, the screen fills
  // the page, and one window fills the screen.
  wide: boolean;
  picture: Box;
  screen: Box;
  // The rounding of the screen's corners.
  radius: number;
}

/**
 * It stands as close as it can: the screen is as large as there is room for, with
 * the first row of keys still in sight. On a phone only the screen is.
 */
export const standIn = (width: number, height: number): Stand => {
  const wide = width >= 760 && height >= 480;
  const across = Math.round(
    wide
      ? Math.min(height / 0.5, (width - 24) / 0.7)
      : Math.max(height / 0.36, width / 0.58)
  );
  const tall = Math.round(across * RATIO);
  const x = Math.round((width - across) / 2);

  if (!wide) {
    return {
      wide,
      picture: {
        x,
        y: Math.round(height / 2 - 0.3356 * tall),
        width: across,
        height: tall,
      },
      screen: { x: 10, y: 10, width: width - 20, height: height - 20 },
      radius: 30,
    };
  }

  const all = ALL * across;
  const top = all < height - 40 ? (height - all) / 2 : 22;
  const y = Math.round(top - LID * tall);
  const [left, up, right, , , , , down] = SCREENS[0];
  const screen = {
    x: Math.round(x + left * across),
    y: Math.round(y + up * tall),
    width: Math.round((right - left) * across),
    height: Math.round((down - up) * tall),
  };
  return {
    wide,
    picture: { x, y, width: across, height: tall },
    screen,
    radius: Math.round(screen.width * 0.034),
  };
};

/**
 * Where the screen is on one side of the laptop, in a picture of that size. From
 * an angle it is a hair larger, to cover the edge of what is in the picture.
 */
export const cornersOn = (
  side: number,
  width: number,
  height: number
): number[] | undefined => {
  const corners = SCREENS[side];
  if (!corners.length) return undefined;
  const grown = side ? 1.012 : 1;
  const middle = [0, 1].map(
    (axis) => [0, 2, 4, 6].reduce((sum, at) => sum + corners[at + axis], 0) / 4
  );
  return corners.map((value, index) => {
    const axis = index % 2;
    const share = middle[axis] + (value - middle[axis]) * grown;
    return share * (axis ? height : width);
  });
};

// The transform that lays a flat box on four corners.
export const laidOn = (
  width: number,
  height: number,
  [x0, y0, x1, y1, x2, y2, x3, y3]: number[]
): string => {
  const a = x1 - x2;
  const b = x3 - x2;
  const c = x0 - x1 + x2 - x3;
  const d = y1 - y2;
  const e = y3 - y2;
  const f = y0 - y1 + y2 - y3;
  const area = a * e - b * d;
  const g = (c * e - b * f) / area;
  const h = (a * f - c * d) / area;
  const matrix = [
    [(x1 - x0 + g * x1) / width, (y1 - y0 + g * y1) / width, 0, g / width],
    [(x3 - x0 + h * x3) / height, (y3 - y0 + h * y3) / height, 0, h / height],
    [0, 0, 1, 0],
    [x0, y0, 0, 1],
  ];
  const values = matrix.flat().map((value) => Number(value.toFixed(9)));
  return `matrix3d(${values.join()})`;
};

// The screen of the laptop on the home page. Its wide layout fits there as well.
export const smallScreenOf = ({ wide, screen }: Stand) => {
  const { width, height } = wide ? screen : { width: 1000, height: 619 };
  return { width, height, radius: px(width * 0.034) };
};
