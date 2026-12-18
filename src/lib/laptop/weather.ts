import { dayOf, inStJohns, ST_JOHNS } from "./time";

// What the icons can show.
export type WeatherKind = "sun" | "part" | "cloud" | "fog" | "rain" | "mix" | "snow";

export interface Forecast {
  now: {
    temperature: number;
    feels: number;
    wind: number;
    gusts: number;
    kind: WeatherKind;
    name: string;
  };
  // The next 12 hours, from this one.
  hours: { hour: number; kind: WeatherKind; temperature: number }[];
  // The next 7 days, from today.
  days: { kind: WeatherKind; name: string; low: number; high: number }[];
  // From Open-Meteo, or made up because it could not be reached.
  real: boolean;
  // When it was made.
  at: number;
}

export const NAMES: Record<WeatherKind, string> = {
  sun: "Sunny",
  part: "Sunny breaks",
  cloud: "Cloudy",
  fog: "Fog",
  rain: "Rain",
  mix: "Rain and snow",
  snow: "Flurries",
};

// ---- Made up, to suit the time of year, for when Open-Meteo cannot be reached ----

const noise = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

const AVERAGE = [-4, -5, -2, 2, 7, 12, 16, 16, 12, 7, 3, -1];

export const madeUpForecast = (date: Date): Forecast => {
  const day0 = Math.floor((date.getTime() - 3.5 * 36e5) / 864e5);
  const month = dayOf(date).month + 1;
  const base = AVERAGE[month - 1];
  const kinds: WeatherKind[] =
    month < 4 || month === 12
      ? ["snow", "mix", "cloud", "part", "fog", "snow", "sun"]
      : month < 7
      ? ["fog", "rain", "cloud", "part", "fog", "sun", "mix"]
      : ["part", "sun", "fog", "cloud", "rain", "sun", "part"];
  const days = Array.from({ length: 7 }, (_, i) => {
    const low = Math.round(base - 3 + noise(day0 + i) * 4);
    const kind = kinds[Math.floor(noise(day0 + i + 0.3) * kinds.length)];
    const high = low + 3 + Math.round(noise(day0 + i + 0.5) * 5);
    return { kind, name: NAMES[kind], low, high };
  });
  const hour =
    parseInt(inStJohns(date, { hour: "numeric", hourCycle: "h23" }), 10) % 24;
  const hours = Array.from({ length: 12 }, (_, i) => {
    const at = (hour + i) % 24;
    const day = days[hour + i >= 24 ? 1 : 0];
    const warmth = Math.max(0, Math.sin(((at - 8) / 14) * Math.PI));
    return {
      hour: at,
      kind: day.kind,
      temperature: Math.round(day.low + (day.high - day.low) * warmth),
    };
  });
  const wind = 24 + Math.round(noise(day0 + 0.7) * 30);
  return {
    now: {
      temperature: hours[0].temperature,
      feels: hours[0].temperature - Math.round(wind / 7),
      wind,
      gusts: wind + 15 + Math.round(noise(day0 + 0.9) * 20),
      kind: days[0].kind,
      name: days[0].name,
    },
    hours,
    days,
    real: false,
    at: date.getTime(),
  };
};

// ---- From Open-Meteo ----

// What a WMO weather code looks like, and what it is called.
const fromCode = (code: number): [WeatherKind, string] => {
  if (code === 0) return ["sun", NAMES.sun];
  if (code <= 2) return ["part", NAMES.part];
  if (code === 3) return ["cloud", NAMES.cloud];
  if (code === 45 || code === 48) return ["fog", NAMES.fog];
  if (code === 56 || code === 57 || code === 66 || code === 67) {
    return ["mix", "Freezing rain"];
  }
  if (code === 73 || code === 75 || code === 86) return ["snow", "Snow"];
  if ((code >= 71 && code <= 77) || code === 85) return ["snow", NAMES.snow];
  if (code >= 95) return ["rain", "Thunderstorms"];
  return ["rain", NAMES.rain];
};

const ADDRESS =
  "https://api.open-meteo.com/v1/forecast?latitude=47.5615&longitude=-52.7126" +
  "&current=temperature_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,wind_gusts_10m" +
  "&hourly=temperature_2m,weather_code" +
  "&daily=weather_code,temperature_2m_max,temperature_2m_min" +
  `&timezone=${encodeURIComponent(ST_JOHNS)}&forecast_days=7`;

interface Answer {
  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    is_day: number;
    weather_code: number;
    wind_speed_10m: number;
    wind_gusts_10m: number;
  };
  hourly: { time: string[]; temperature_2m: number[]; weather_code: number[] };
  daily: {
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
  };
}

export const fetchForecast = async (): Promise<Forecast> => {
  const answer = await fetch(ADDRESS);
  if (!answer.ok) throw new Error(`Open-Meteo said ${answer.status}`);
  const { current, hourly, daily }: Answer = await answer.json();
  const from = Math.max(
    0,
    hourly.time.findIndex((time) => time.slice(0, 13) === current.time.slice(0, 13))
  );
  const [kind, day] = fromCode(current.weather_code);
  // The sun is down.
  const night = { sun: "Clear", part: "Partly cloudy" } as Record<string, string>;
  const name = (!current.is_day && night[kind]) || day;
  return {
    now: {
      temperature: Math.round(current.temperature_2m),
      feels: Math.round(current.apparent_temperature),
      wind: Math.round(current.wind_speed_10m),
      gusts: Math.round(current.wind_gusts_10m),
      kind,
      name,
    },
    hours: hourly.time.slice(from, from + 12).map((time, i) => ({
      hour: Number(time.slice(11, 13)),
      kind: fromCode(hourly.weather_code[from + i])[0],
      temperature: Math.round(hourly.temperature_2m[from + i]),
    })),
    days: daily.weather_code.map((code, i) => {
      const [dayKind, dayName] = fromCode(code);
      return {
        kind: dayKind,
        name: dayName,
        low: Math.round(daily.temperature_2m_min[i]),
        high: Math.round(daily.temperature_2m_max[i]),
      };
    }),
    real: true,
    at: Date.now(),
  };
};

// The forecast to show: Open-Meteo's, a made-up one if it could not be reached, or none yet.
export const forecastOf = (state: {
  forecast?: Forecast;
  noForecast?: boolean;
  now: Date;
}): Forecast | undefined =>
  state.forecast || (state.noForecast ? madeUpForecast(state.now) : undefined);
