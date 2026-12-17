import React from "react";
// Lib
import { ProgramId } from "../../lib/laptop/programs";

const INK = "#17151F";
// A square with sides that bulge a little.
const TILE = "M32 2C10 2 2 10 2 32s8 30 30 30 30-8 30-30S54 2 32 2z";

const PADS = [
  ["#F08BB0", "#46B8C4", "#4A4563"],
  ["#4A4563", "#F6CE4E", "#7DB84A"],
  ["#F07F3C", "#4A4563", "#8F7BE8"],
];

type ArtId = Exclude<ProgramId, "about"> | "trash";

// The color of each tile, and what is on it.
const ART: Record<ArtId, [string, JSX.Element]> = {
  files: [
    "#4F8DF5",
    <>
      <path
        d="M12 20q0-4 4-4h10l5 5h17q4 0 4 4v20q0 4-4 4H16q-4 0-4-4z"
        fill="#DCE9FF"
      />
      <path d="M12 28h40v17q0 4-4 4H16q-4 0-4-4z" fill="#FFFFFF" />
    </>,
  ],
  browser: [
    "#19A89A",
    <>
      <circle cx={32} cy={32} r={19} fill="#FFFFFF" />
      <path
        d="M32 13c-12 12-12 26 0 38M32 13c12 12 12 26 0 38M14 26h36M14 38h36"
        fill="none"
        stroke="#0E7268"
        strokeWidth={3}
      />
    </>,
  ],
  notes: [
    "#FFD44D",
    <>
      <rect x={15} y={13} width={34} height={39} rx={4} fill="#FFFFFF" />
      <path d="M15 17q0-4 4-4h26q4 0 4 4v5H15z" fill="#E0402F" />
      <path
        d="M21 30h22M21 37h22M21 44h13"
        stroke="#8A8894"
        strokeWidth={3}
        strokeLinecap="round"
      />
    </>,
  ],
  paint: [
    "#FFFFFF",
    <g fill="none" strokeWidth={9} strokeLinecap="round">
      <path d="M15 22q10-10 18 0t17-2" stroke="#F08BB0" />
      <path d="M15 34q10-10 18 0t17-2" stroke="#2D5BE3" />
      <path d="M15 46q10-10 18 0t17-2" stroke="#F6CE4E" />
    </g>,
  ],
  beats: [
    "#2B2740",
    <>
      {PADS.map((row, down) =>
        row.map((color, right) => (
          <rect
            key={`${right} ${down}`}
            x={14 + right * 13}
            y={14 + down * 13}
            width={10}
            height={10}
            rx={2.5}
            fill={color}
          />
        ))
      )}
    </>,
  ],
  mines: [
    "#7DB84A",
    <g strokeLinecap="round">
      <path d="M27 14v36" stroke={INK} strokeWidth={4} />
      <path d="M27 14l22 9-22 10z" fill="#E0402F" />
      <path d="M15 51h26" stroke={INK} strokeWidth={5} />
    </g>,
  ],
  terminal: [
    INK,
    <g fill="none" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 22l11 10-11 10" stroke="#8CF0B4" />
      <path d="M34 43h13" stroke="#FFFFFF" />
    </g>,
  ],
  settings: [
    "#A9AABB",
    <>
      <path
        d="M15 22h34M15 33h34M15 44h34"
        stroke="#FFFFFF"
        strokeWidth={5}
        strokeLinecap="round"
      />
      <circle cx={40} cy={22} r={5} fill={INK} />
      <circle cx={24} cy={33} r={5} fill={INK} />
      <circle cx={36} cy={44} r={5} fill={INK} />
    </>,
  ],
  trash: [
    "#E4E3EC",
    <path
      d="M15 20h34M27 14h10M19 20l3 30h20l3-30M28 28v14M36 28v14"
      fill="none"
      stroke={INK}
      strokeWidth={4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />,
  ],
};

// The picture of a program in the dock.
const ProgramArt = ({ id }: { id: ArtId }) => {
  const [color, picture] = ART[id];

  return (
    <svg aria-hidden="true" viewBox="0 0 64 64">
      <path d={TILE} fill={color} />
      {picture}
      <path
        d={TILE}
        fill="none"
        stroke={INK}
        strokeOpacity={0.28}
        strokeWidth={1.5}
      />
    </svg>
  );
};

export default ProgramArt;
