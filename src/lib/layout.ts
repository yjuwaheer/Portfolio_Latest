import { MEASURED } from "../data/text";
import TextFitter, { Gap } from "./TextFitter";

// The laptop on the homepage, standing at the bottom right of the screen.
export interface LaptopLayout {
  width: number;
  height: number;
  right: number;
  bottom: number;
  // What the text beside it keeps clear of.
  beside: number;
  // What the sentence above it keeps clear of, from the top down.
  gaps: Gap[];
}

// Where a project goes, beside the words about it.
export interface Place {
  width: number;
  height: number;
  // The line about it in large type, if there is room for that.
  line?: number;
}

/**
 * The sizes that depend on the screen, in pixels. On a wide screen a page fits,
 * and on a phone it scrolls. Everything that only changes at a breakpoint is a
 * Tailwind class instead.
 */
export interface Layout {
  width: number;
  height: number;
  // Matches the "wide" breakpoint in tailwind.config.js.
  wide: boolean;
  // Where a page's content starts and ends, clear of the header and footer.
  padding: string;
  // How wide that content can be.
  across: number;
  hello: number;
  laptop: LaptopLayout;
  // The names on the Projects page, and those in the Archive.
  projects: number;
  archive: number;
  // The name of a project, with "beside" pixels taken up on its right.
  project: (name: string, beside?: number) => number;
  // The place for a project on a wide screen. It ends at the right edge and keeps
  // its shape, its width over its height. The words get the rest of the width.
  place: (name: string, shape?: number) => Place;
  // The inside of the frame around an app in that place.
  frame: (name: string) => { width: number; height: number };
  // How wide a phone is, with its frame. On a wide screen it stands at the full
  // height of a page.
  phone: number;
  // The same for a phone around a picture of its screen, on a wide screen.
  phoneAround: (shape: number) => number;
  // Whether screenshots fit between the words about a project and its phone.
  between: (name: string) => boolean;
  // The line about a project, where it has room to be large.
  summary: number;
  avatar: number;
  hi: number;
  passionate: number;
  story: number;
  dad: number;
  lost: number;
}

// The least height of a page. A lower screen scrolls.
const LEAST_HEIGHT = 560;

// The height of the laptop's picture next to its width.
const LAPTOP_RATIO = 0.917;
// The empty edges around the laptop in its picture.
const EMPTY = { above: 0.03, below: 0.022, right: 0.038 };
// How far in from the right the laptop reaches, down to each height.
const LAPTOP_SHAPE = [
  { until: 0.24, reach: 0.662 },
  { until: 0.52, reach: 0.707 },
  { until: 1, reach: 0.932 },
];
// The least space between the laptop and the sentence.
const CLEAR = 22;

// The least width of the words about a project, the space beside them and that
// under its name.
export const PROJECT = { words: 300, across: 56, down: 26 };
// The shape of an app made for a desk.
export const DESK = 1.7805;
// The line around an app, on both sides together.
export const BORDER = 8;
// The phone around the screen of an app, on both sides together.
export const SHELL = 22;
// The least room for the words about a project to be in large type.
const LARGE = { width: 380, height: 400 };
// The least width of the words beside screenshots, and that of the screenshots
// next to the height of the page. Any narrower, and they look lost beside it.
export const BETWEEN = { words: 380, screenshots: 0.6 };

/**
 * Stands the laptop in the corner of a w by h page, where it reaches up beside
 * the sentence, which is sentenceHeight tall and goes around it. On a phone it
 * has the width of the page to itself.
 */
function placeLaptop(
  wide: boolean,
  w: number,
  h: number,
  side: number,
  bottom: number,
  sentenceHeight: number
): LaptopLayout {
  const width = wide
    ? Math.min(500, w * 0.4, h * 0.72)
    : Math.min(420, w * 0.98);
  const height = width * LAPTOP_RATIO;
  const top = h - height * (1 - EMPTY.below);

  const gaps: Gap[] = [];
  if (wide) {
    let end = 0;
    const add = (until: number, gap: number) => {
      const stop = Math.min(until, sentenceHeight);
      if (stop > end) gaps.push({ width: gap, height: stop - end });
      end = Math.max(end, stop);
    };
    add(top + EMPTY.above * height, 0);
    LAPTOP_SHAPE.forEach(({ until, reach }) =>
      add(top + until * height, reach * width + CLEAR)
    );
  }

  return {
    width,
    height,
    right: side - width * EMPTY.right,
    bottom: bottom - height * EMPTY.below,
    beside: wide ? width * 0.97 + 20 : 0,
    gaps,
  };
}

export function getLayout(
  width: number,
  height: number,
  fitter: TextFitter
): Layout {
  const wide = width >= 900 && height >= 520;
  const side = !wide ? 20 : width >= 1100 ? 60 : 44;
  const top = wide ? 78 : 112;
  // On a phone the footer comes after the content, instead of lying over it.
  const bottom = wide ? 68 : 0;
  const w = width - side * 2;
  const h = (wide ? height : Math.max(height, LEAST_HEIGHT)) - top - bottom;
  const helloHeight = h - 226;
  const laptop = placeLaptop(wide, w, h, side, bottom, helloHeight);
  const largest = wide ? Math.min(200, h * 0.178) : Math.min(84, w * 0.2);
  const summary = wide ? Math.min(74, h * 0.11) : 17;
  // It keeps the shape of a phone, as long as the page is wide enough for that.
  const phone = wide
    ? Math.max(280, Math.min(Math.max(350, w * 0.28), h * 0.486))
    : Math.min(430, w);

  const unbroken = (name: string) => name.replace(/ /g, "~") + "●";
  const project = (name: string, beside = 0) =>
    fitter.fit(
      unbroken(name),
      (w - beside) * (wide ? 0.98 : 0.92),
      largest * 1.02,
      1,
      largest
    );
  const place = (name: string, shape = DESK): Place => {
    const tall = h - project(name) - PROJECT.down;
    const across = Math.min(w - PROJECT.words - PROJECT.across, tall * shape);
    const words = w - PROJECT.across - across;
    return {
      width: across,
      height: tall,
      line:
        words > LARGE.width && tall > LARGE.height
          ? Math.min(summary, words * 0.1, tall * 0.1)
          : undefined,
    };
  };

  // Names that fill a page, next to what else is on it. On a phone they scroll.
  const names = (text: string, rest: number) =>
    wide
      ? fitter.fit(text, w * 0.985, h - rest, 1.02, 182)
      : Math.min(72, w * 0.148);

  return {
    width,
    height,
    wide,
    padding: `${top}px ${side}px ${bottom}px`,
    across: w,
    hello: wide
      ? fitter.fitAround(
          MEASURED.hello,
          w * 0.985,
          helloHeight,
          0.98,
          210,
          laptop.gaps
        )
      : Math.min(92, w * 0.168),
    laptop,
    projects: names(MEASURED.projects, 140),
    archive: names(MEASURED.archive, 124),
    project,
    place,
    frame: (name) => {
      const { width, height } = place(name);
      return { width: width - BORDER, height: height - BORDER };
    },
    phone,
    phoneAround: (shape) => Math.round((h - SHELL) * shape + SHELL),
    between: (name) => {
      const size = project(name, phone + PROJECT.across);
      const words = Math.max(
        BETWEEN.words,
        fitter.widthOf(unbroken(name), size)
      );
      const left = w - phone - PROJECT.across * 2 - words;
      return wide && left >= BETWEEN.screenshots * h;
    },
    summary,
    avatar: wide ? Math.min(230, h * 0.3) : Math.min(240, w * 0.56),
    hi: wide ? Math.min(110, width * 0.08) : Math.min(84, w * 0.19),
    passionate: wide
      ? fitter.fit(MEASURED.passionate, w * 0.985, h - 262, 0.93, 300)
      : Math.min(120, w * 0.222),
    story: Math.min(
      ...MEASURED.story.map((text) =>
        fitter.fit(text, w * 0.97, h - (wide ? 90 : 60), 1.2, wide ? 64 : 40)
      )
    ),
    dad: fitter.fit(MEASURED.dad, w * 0.985, h - 40, 0.99, 210),
    lost: wide ? Math.min(330, h * 0.5) : width * 0.42,
  };
}
