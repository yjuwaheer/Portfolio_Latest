import { clamp } from "./numbers";

// How light it is outside.
export type Sky = "night" | "dawn" | "day" | "dusk";

// St. John's: its latitude, and when the sun is highest there, in hours UTC.
const LATITUDE = 47.56;
const NOON = 15.51;
// How long dawn and dusk last on either side of the sun's rise and set, in hours.
const TWILIGHT = 0.8;

const DEGREE = Math.PI / 180;
const DAY = 24 * 60 * 60 * 1000;

/**
 * Where the sun is over St. John's: how many hours it is past its highest point,
 * or before it, and how many it takes from there to the horizon on that day.
 */
export const sunAt = (date: Date) => {
  const year = date.getUTCFullYear();
  const day =
    (Date.UTC(year, date.getUTCMonth(), date.getUTCDate()) -
      Date.UTC(year, 0, 0)) /
    DAY;
  const tilt = -23.44 * Math.cos(((2 * Math.PI) / 365) * (day + 10)) * DEGREE;
  const half =
    Math.acos(clamp(-Math.tan(LATITUDE * DEGREE) * Math.tan(tilt), -1, 1)) /
    DEGREE /
    15;

  let past = date.getUTCHours() + date.getUTCMinutes() / 60 - NOON;
  if (past < -12) past += 24;
  if (past > 12) past -= 24;
  return { past, half };
};

export const skyAt = (date: Date): Sky => {
  const { past, half } = sunAt(date);
  if (Math.abs(past + half) < TWILIGHT) return "dawn";
  if (Math.abs(past - half) < TWILIGHT) return "dusk";
  return Math.abs(past) < half ? "day" : "night";
};

// How far the sun is on its way, from -1 as it rises to 1 as it sets.
export const sunShareAt = (date: Date) => {
  const { past, half } = sunAt(date);
  return Math.round((past / half) * 100) / 100;
};
