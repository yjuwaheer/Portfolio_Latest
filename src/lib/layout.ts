import { MEASURED } from "../data/text";
import TextFitter from "./TextFitter";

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
  laptop: number;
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

  return {
    width,
    height,
    wide,
    padding: `${top}px ${side}px ${bottom}px`,
    hello: fitter.fit(
      MEASURED.hello,
      w * 0.985,
      h - (wide ? 226 : short ? 320 : 350),
      0.98,
      210
    ),
    laptop: wide ? Math.min(300, h * 0.42) : Math.min(150, width * 0.37),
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
