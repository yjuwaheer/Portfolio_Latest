import { MEASURED } from "../data/text";
import TextFitter, { Gap } from "./TextFitter";

/** The laptop on the homepage, standing at the bottom right of the screen. */
export interface LaptopLayout {
  width: number;
  height: number;
  right: number;
  bottom: number;
  /** What the text beside it keeps clear of. */
  beside: number;
  /** What the sentence above it keeps clear of, from the top down. */
  gaps: Gap[];
}

/**
 * The sizes that depend on the screen, in pixels. Everything that only changes
 * at a breakpoint is a Tailwind class instead.
 */
export interface Layout {
  width: number;
  height: number;
  /** Matches the "wide" breakpoint in tailwind.config.js. */
  wide: boolean;
  /** Where a page's content starts and ends, clear of the header and footer. */
  padding: string;
  hello: number;
  laptop: LaptopLayout;
  projects: number;
  project: (name: string) => number;
  /** The line about a project that has nothing else to show. */
  summary: number;
  avatar: number;
  hi: number;
  passionate: number;
  story: number;
  dad: number;
  lost: number;
}

/** The height of the laptop's picture next to its width. */
const LAPTOP_RATIO = 0.917;
/** The empty edges around the laptop in its picture. */
const EMPTY = { above: 0.03, below: 0.022, right: 0.038 };
/** How far in from the right the laptop reaches, down to each height. */
const LAPTOP_SHAPE = [
  { until: 0.24, reach: 0.662 },
  { until: 0.52, reach: 0.707 },
  { until: 1, reach: 0.932 },
];
/** The least space between the laptop and the sentence. */
const CLEAR = 22;

/**
 * Stands the laptop in the corner of a w by h page. On a wide screen it reaches
 * up beside the sentence, which is sentenceHeight tall and goes around it.
 */
function placeLaptop(
  screen: number,
  w: number,
  h: number,
  side: number,
  bottom: number,
  sentenceHeight: number
): LaptopLayout {
  const wide = screen >= 900;
  const large = screen >= 600;
  const width = wide
    ? Math.min(500, w * 0.4, h * 0.72)
    : large
    ? Math.min(380, w * 0.46)
    : Math.min(215, (w - 146) / 0.96);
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
    beside: large ? width * 0.97 + 20 : 0,
    gaps,
  };
}

export function getLayout(
  width: number,
  height: number,
  fitter: TextFitter
): Layout {
  const wide = width >= 900;
  const short = height < 720;
  const side = width >= 1100 ? 60 : wide ? 44 : 20;
  const top = wide ? 78 : 112;
  const bottom = 68;
  const w = width - side * 2;
  const h = height - top - bottom;
  const helloHeight = h - (wide ? 226 : short ? 320 : 350);
  const laptop = placeLaptop(width, w, h, side, bottom, helloHeight);

  return {
    width,
    height,
    wide,
    padding: `${top}px ${side}px ${bottom}px`,
    hello: fitter.fitAround(
      MEASURED.hello,
      w * 0.985,
      helloHeight,
      0.98,
      210,
      laptop.gaps
    ),
    laptop,
    projects: fitter.fit(
      MEASURED.projects,
      w * 0.985,
      h - (wide ? 124 : 130),
      1.02,
      182
    ),
    project: (name) =>
      fitter.fit(
        name.replace(/ /g, "~") + "●",
        w * (wide ? 0.98 : 0.92),
        wide ? 202 : 90,
        1,
        wide ? 200 : 84
      ),
    summary: wide ? Math.min(48, width * 0.036) : 28,
    avatar: wide ? Math.min(230, h * 0.3) : 104,
    hi: wide ? Math.min(110, width * 0.08) : Math.min(52, width * 0.13),
    passionate: fitter.fit(
      MEASURED.passionate,
      w * 0.985,
      h - (wide ? 262 : 258),
      0.93,
      300
    ),
    story: Math.min(
      ...MEASURED.story.map((text) =>
        fitter.fit(text, w * 0.97, h - (wide ? 90 : 60), 1.2, wide ? 64 : 40)
      )
    ),
    dad: fitter.fit(MEASURED.dad, w * 0.985, h - 40, 0.99, 210),
    lost: wide ? Math.min(330, h * 0.5) : width * 0.42,
  };
}
