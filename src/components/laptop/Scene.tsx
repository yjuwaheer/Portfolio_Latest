import React, { useId } from "react";
// Lib
import { clamp } from "../../lib/laptop/numbers";
import { Sky } from "../../lib/laptop/sky";

const INK = "#17151F";
const CREAM = "#FFFDF7";
const PANE = "#3A4A63";
const LAMP = "#FFD978";

interface Light {
  // From the top of the sky to the bottom.
  sky: [string, string, string];
  // Of the sea, near and far.
  sea: [string, string];
  // The hills, from the front to the back.
  hills: [string, string, string];
  tower: string;
  // What lies over the houses, and how thick.
  shade: [string, number];
}

const LIGHT: Record<Sky, Light> = {
  night: {
    sky: ["#0C1136", "#252C70", "#47509B"],
    sea: ["#1B2560", "#2F3B83"],
    hills: ["#26305F", "#1D2650", "#31407A"],
    tower: "#6E6F93",
    shade: ["#0B1038", 0.5],
  },
  dawn: {
    sky: ["#93A9F2", "#F3C3CF", "#FFE0B0"],
    sea: ["#7F9FD6", "#F2C6C0"],
    hills: ["#6F8F7C", "#587A6E", "#A3B79C"],
    tower: "#C9AFA4",
    shade: ["#6B4C8F", 0.12],
  },
  day: {
    sky: ["#58B0F3", "#A6D9FB", "#E1F4FF"],
    sea: ["#2F86C9", "#67B5E4"],
    hills: ["#5E8F6B", "#47785A", "#8DB48A"],
    tower: "#C9B79E",
    shade: ["#000000", 0],
  },
  dusk: {
    sky: ["#2B2C78", "#A5518F", "#FFA564"],
    sea: ["#5A3C83", "#E58A78"],
    hills: ["#5C4F78", "#46406B", "#7B5F86"],
    tower: "#8C6E86",
    shade: ["#3A1C5C", 0.28],
  },
};

// The houses of Jellybean Row: their walls, their doors and how high they are.
const ROW: [string, string, number][] = [
  ["#2E9E94", "#17444A", 262],
  ["#F3C23C", "#B8322A", 286],
  ["#D8412F", "#FFD968", 250],
  ["#5B86D6", "#F7F1E3", 276],
  ["#F08BB0", "#2B3A77", 268],
  ["#7DB84A", "#7A2A35", 292],
  ["#F07F3C", "#20595C", 256],
  ["#6F59C4", "#FFC94A", 280],
  ["#E3503F", "#F7F1E3", 264],
  ["#46B8C4", "#8A2F5E", 288],
  ["#F6CE4E", "#2E5FA8", 252],
  ["#E9749F", "#F7F1E3", 274],
  ["#4C9F62", "#F3C23C", 284],
  ["#3F6FC4", "#D8412F", 260],
];
const HOUSE = 122;

// The street goes down a little.
const streetAt = (x: number) => 775 + x * 0.062;
const alongStreet = (below: number) =>
  `M-10 ${streetAt(-10) + below}L1610 ${streetAt(1610) + below}`;

const houseAt = (index: number) => {
  const x = index * HOUSE - 52;
  const high = ROW[index][2];
  const top = Math.round(streetAt(x + HOUSE)) - high;
  // Two out of three have a floor under the roof.
  return { x, top, high, attic: index % 3 !== 1 };
};

// Where the windows of a house are, from its top left.
const WINDOWS = [
  [23, 28],
  [77, 28],
  [23, 104],
  [77, 104],
  [77, 180],
];

const House = ({ index }: { index: number }) => {
  const [walls, door] = ROW[index];
  const { x, top, high, attic } = houseAt(index);
  const boards = Array.from(
    { length: Math.floor(high / 11) },
    (_, row) => `M${x} ${top + 14 + row * 11}h${HOUSE}`
  );
  const teeth = Array.from(
    { length: 6 },
    (_, tooth) => `M${x + 11 + tooth * 20} ${top + 6}v7`
  );

  return (
    <g>
      <rect x={x} y={top} width={HOUSE} height={high + 40} fill={walls} />
      <path
        d={boards.join("")}
        stroke={INK}
        strokeOpacity={0.09}
        strokeWidth={2}
      />
      {attic && (
        <>
          <path d={`M${x} ${top}l7 -46h${HOUSE - 14}l7 46z`} fill="#4A4658" />
          {[18, 72].map((side) => (
            <g key={side}>
              <path
                d={`M${x + side} ${top - 4}v-32l16 -13 16 13v32z`}
                fill={CREAM}
              />
              <rect
                x={x + side + 6}
                y={top - 32}
                width={20}
                height={26}
                fill={PANE}
              />
            </g>
          ))}
        </>
      )}
      <rect x={x} y={top - 7} width={HOUSE} height={13} fill={CREAM} />
      <path d={teeth.join("")} stroke={CREAM} strokeWidth={6} />
      <rect x={x} y={top} width={6} height={high + 40} fill={CREAM} />
      <rect
        x={x + HOUSE - 6}
        y={top}
        width={6}
        height={high + 40}
        fill={CREAM}
      />
      {WINDOWS.map(([left, down]) => (
        <g
          key={`${left} ${down}`}
          transform={`translate(${x + left} ${top + down})`}
        >
          <rect x={-5} y={-5} width={32} height={52} fill={CREAM} />
          <rect width={22} height={42} fill={PANE} />
          <path d="M0 21h22" stroke={CREAM} strokeWidth={3.5} />
          <rect x={-8} y={46} width={38} height={5} fill={CREAM} />
        </g>
      ))}
      <rect
        x={x + 15}
        y={top + 168}
        width={42}
        height={high - 138}
        fill={CREAM}
      />
      <rect
        x={x + 21}
        y={top + 186}
        width={30}
        height={high - 156}
        fill={door}
      />
      <rect x={x + 21} y={top + 173} width={30} height={9} fill={PANE} />
      <circle cx={x + 46} cy={top + 224} r={2.6} fill={CREAM} />
    </g>
  );
};

const HOUSES = ROW.map((_, index) => <House key={index} index={index} />);

// The outline of the whole row and its street, for the dark to lie over.
const OUTLINE =
  ROW.map((_, index) => {
    const { x, top, attic } = houseAt(index);
    return attic
      ? `M${x} ${top}l7 -46h9l16 -7 16 7h22l16 -7 16 7h${
          HOUSE - 109
        }l7 46V905h-${HOUSE}z`
      : `M${x} ${top - 7}h${HOUSE}V905h-${HOUSE}z`;
  }).join("") + `${alongStreet(14)}V990H-10z`;

// The windows where somebody is home.
const LIT = ROW.map((_, index) => {
  const { x, top } = houseAt(index);
  return WINDOWS.filter(
    (_window, at) => (index * 7 + at * 5 + (index % 2) * at) % 5 < 3
  )
    .map(([left, down]) => `M${x + left} ${top + down}h22v42h-22z`)
    .join("");
}).join("");

const STARS = Array.from({ length: 70 }, (_, index) => (
  <circle
    key={index}
    cx={(index * 397 + 61) % 1600}
    cy={(index * index * 53 + index * 31) % 430}
    r={index % 7 === 0 ? 2.6 : 1.6}
    fill="#FFFFFF"
    opacity={0.75}
  />
));

const SLOPE = "M0 900q180 -70 420 -40 300 40 520 10 320 -40 660 30v90H0z";

// Icebergs come by from April to June.
const isIcebergSeason = () => {
  const month = new Date().getMonth();
  return month > 2 && month < 6;
};

interface Props {
  sky: Sky;
  // How far the sun is on its way, from -1 as it rises to 1 as it sets.
  sun: number;
  // Seen from the houses, or from the hill across from them.
  from: "row" | "hill";
}

// St. John's: its row houses, the Narrows and Signal Hill with Cabot Tower.
const Scene = React.memo(({ sky, sun, from }: Props) => {
  const id = useId();
  const light = LIGHT[sky];
  const [front, middle, back] = light.hills;
  const [dark, depth] = light.shade;
  const night = sky === "night";
  const pane = night ? LAMP : PANE;
  const row = from === "row";

  const way = clamp(sun, -1.1, 1.1);
  const sunX = 800 + way * 620;
  const sunY = 150 + way * way * 300;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1600 990"
      preserveAspectRatio="xMidYMax slice"
      className="os-picture"
    >
      <defs>
        <linearGradient id={`${id}sky`} x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor={light.sky[0]} />
          <stop offset={0.42} stopColor={light.sky[1]} />
          <stop offset={0.66} stopColor={light.sky[2]} />
        </linearGradient>
        <linearGradient id={`${id}sea`} x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor={light.sea[1]} />
          <stop offset={1} stopColor={light.sea[0]} />
        </linearGradient>
      </defs>
      <rect width={1600} height={990} fill={`url(#${id}sky)`} />

      {night ? (
        <g>
          {STARS}
          <path
            d="M330 128a58 58 0 1 0 52 84 47 47 0 1 1 -52 -84z"
            fill="#FFF6D6"
          />
        </g>
      ) : (
        <g>
          <circle cx={sunX} cy={sunY} r={92} fill="#FFFFFF" opacity={0.22} />
          <circle
            cx={sunX}
            cy={sunY}
            r={50}
            fill={sky === "dusk" ? "#FFD08A" : "#FFF3C4"}
          />
          <g fill="#FFFFFF" opacity={sky === "day" ? 0.92 : 0.5}>
            <path d="M150 300q-46 0 -46 -30t44 -32q10 -44 58 -42 36 2 48 34 44 -8 52 30 2 40 -40 40z" />
            <path d="M1256 236q-34 0 -34 -24t34 -25q10 -32 46 -30 28 2 38 26 40 -6 42 26 0 27 -32 27z" />
          </g>
        </g>
      )}

      {/* The Southside Hills */}
      <path
        d="M0 520q120 -78 250 -70 150 12 230 74 60 44 92 86H0z"
        fill={middle}
      />
      <path d="M0 560q150 -50 290 -26 130 22 220 76H0z" fill={front} />
      {isIcebergSeason() && (
        <path
          d="M596 566l26 -62 20 22 24 -46 30 58 16 28z"
          fill="#FFFFFF"
          stroke="#BFE4F2"
          strokeWidth={3}
        />
      )}
      <rect y={566} width={1600} height={430} fill={`url(#${id}sea)`} />

      {/* Signal Hill, across the Narrows */}
      <path
        d="M640 610q60 -60 110 -84 44 -56 110 -92 60 -36 120 -34 74 4 130 52 70 34 130 40 130 14 360 100v60H640z"
        fill={middle}
      />
      <path
        d="M716 610q70 -30 126 -78 60 -44 130 -52 70 34 150 46 120 16 190 84z"
        fill={front}
      />
      <path
        d="M1010 610q60 -46 150 -52 200 -8 440 30v22z"
        fill={back}
        opacity={0.7}
      />

      {/* Cabot Tower */}
      <g fill={light.tower}>
        <rect x={932} y={358} width={66} height={46} />
        <path d="M928 358h74v-9h-9v5h-9v-5h-9v5h-9v-5h-9v5h-9v-5h-9v5h-9v-5h-9z" />
        <path d="M976 350v-40l5 -5h14l5 5v40z" />
        <path d="M973 308h30l-6 -8h-18z" />
      </g>
      <path
        d="M988 300v-30"
        stroke={night ? "#B9BCE0" : "#4A4658"}
        strokeWidth={3}
      />
      <path d="M989 270l22 6 -22 7z" fill="#E0402F" />
      <path
        d="M944 372h9v15h-9zM964 372h9v15h-9zM984 322h8v12h-8z"
        fill={pane}
      />

      {/* A boat on its way in */}
      <path
        d="M60 640h90M240 668h60M520 636h70M690 660h110M930 640h70M1180 662h90M1380 640h60"
        stroke="#FFFFFF"
        strokeOpacity={0.35}
        strokeWidth={5}
        strokeLinecap="round"
      />
      <path d="M590 628h104l-14 30h-74z" fill="#C8382C" />
      <path d="M596 636h92" stroke="#FFFFFF" strokeWidth={5} />
      <rect x={622} y={602} width={34} height={26} fill={CREAM} />
      <path d="M628 608h9v9h-9zM642 608h9v9h-9z" fill={pane} />
      <path d="M664 628v-44" stroke="#4A4658" strokeWidth={4} />

      {row ? (
        <>
          {HOUSES}
          <path d={`${alongStreet(14)}V990H-10z`} fill="#8D8A97" />
          <path d={`${alongStreet(34)}V990H-10z`} fill="#4B495A" />
          <path
            d={alongStreet(92)}
            stroke="#F3C23C"
            strokeWidth={5}
            strokeDasharray="46 34"
          />
        </>
      ) : (
        <path d={SLOPE} fill={middle} />
      )}
      {depth > 0 && (
        <path d={row ? OUTLINE : SLOPE} fill={dark} opacity={depth} />
      )}
      {row && (night || sky === "dusk") && (
        <path
          d={LIT}
          fill="#FFE08C"
          stroke="#FFE08C"
          strokeOpacity={0.25}
          strokeWidth={12}
        />
      )}
    </svg>
  );
});

export default Scene;
