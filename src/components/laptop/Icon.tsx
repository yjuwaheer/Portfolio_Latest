import React from "react";

const ICONS = {
  back: "M15 5l-7 7 7 7",
  bin: "M5 7h14M10 4h4M7 7l1 13h8l1-13",
  box: "M5 6h14v12H5z",
  brush: "M4 20q0-5 4-6l9-10 3 3-9 10q-1 4-7 3z",
  bucket: "M5 12l8-8 7 7-8 8zM9 4l5 5M20.5 15c2 3 0 5-1 5s-2-1.6 1-5z",
  eraser: "M9 19l-5-5 9-9 7 7-7 7zM8.5 9.5l7 7M9 19h11",
  flag: "M7 21V4l11 4-11 4",
  forward: "M9 5l7 7-7 7",
  home: "M4 11l8-7 8 7v9h-5v-6H9v6H4z",
  leave: "M10 4H4v16h6M9 12h12M16 7l5 5-5 5",
  line: "M5 19L19 5",
  mute: "M4 9v6h4l5 4V5L8 9zM16 9.5l5 5M21 9.5l-5 5",
  oval: "M12 6c5 0 8 2.6 8 6s-3 6-8 6-8-2.6-8-6 3-6 8-6z",
  play: "M8 5v14l11-7z",
  plus: "M12 5v14M5 12h14",
  sound: "M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11",
  stop: "M7 7h10v10H7z",
  undo: "M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10h-4",
};

export type IconName = keyof typeof ICONS;

interface Props {
  name: IconName;
  size?: number;
  thickness?: number;
  fill?: string;
}

// An icon on one of the laptop's buttons.
const Icon = ({ name, size = 18, thickness = 2, fill = "none" }: Props) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={fill}
    strokeWidth={thickness}
    className="os-icon"
  >
    <path d={ICONS[name]} />
  </svg>
);

// Cabot Tower, the mark of the laptop's own system.
export const TowerMark = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" width={18} height={18}>
    <path
      d="M3 22V11h3v2.5h3V11h3V6h8v16h-6v-4h-3v4zM16.8 5V1h4.7l-1.3 1.7 1.3 1.7h-3.2V5z"
      fill="currentColor"
    />
  </svg>
);

export default Icon;
