import React from "react";
// Lib
import { WeatherKind } from "../../lib/laptop/weather";

const CLOUD =
  "M9 25h14a5.5 5.5 0 0 0 .8-10.9A7.5 7.5 0 0 0 9.4 16.3 4.4 4.4 0 0 0 9 25z";

// The sky, as a small picture.
const WeatherIcon = ({ kind, size = 28 }: { kind: WeatherKind; size?: number }) => {
  const sunny = kind === "sun" || kind === "part";
  const cloudy = kind !== "sun" && kind !== "fog";
  const wet = kind === "rain" || kind === "mix";
  const snowy = kind === "snow" || kind === "mix";
  const flakes =
    kind === "mix"
      ? [
          [18, 28],
          [24, 27],
        ]
      : [
          [10, 27.5],
          [16, 29],
          [22, 27.5],
        ];

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      className="os-weather-icon"
    >
      {sunny && (
        <g transform={kind === "part" ? "translate(-3 -4) scale(.78)" : undefined}>
          <circle cx={16} cy={16} r={6} fill="#F6CE4E" stroke="#9A6A00" strokeWidth={1.5} />
          <path
            d="M16 4v3M16 25v3M4 16h3M25 16h3M7.5 7.5l2 2M22.5 22.5l2 2M7.5 24.5l2-2M22.5 9.5l2-2"
            stroke="#9A6A00"
            strokeWidth={2}
            strokeLinecap="round"
          />
        </g>
      )}
      {cloudy && (
        <path
          d={CLOUD}
          fill={kind === "part" ? "#FFFFFF" : "#D6D4E0"}
          stroke="#5B5968"
          strokeWidth={1.6}
          strokeLinejoin="round"
          transform={kind === "part" ? "translate(4 3)" : "translate(1 -2)"}
        />
      )}
      {kind === "fog" && (
        <path
          d="M5 10h22M8 15h19M5 20h22M9 25h14"
          stroke="#5B5968"
          strokeWidth={2.4}
          strokeLinecap="round"
        />
      )}
      {wet && (
        <path
          d={
            kind === "mix"
              ? "M12 26l-1.5 3.5"
              : "M11 26l-1.5 3.5M17 26l-1.5 3.5M23 26l-1.5 3.5"
          }
          stroke="#2D5BE3"
          strokeWidth={2}
          strokeLinecap="round"
        />
      )}
      {snowy && (
        <g fill="#2D5BE3">
          {flakes.map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r={1.7} />
          ))}
        </g>
      )}
    </svg>
  );
};

export default WeatherIcon;
