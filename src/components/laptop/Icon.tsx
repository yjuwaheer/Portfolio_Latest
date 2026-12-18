import React from "react";

const ICONS = {
  again: "M4 12a8 8 0 1 0 2.3-5.7M4 4v4.5h4.5",
  back: "M15 5l-7 7 7 7",
  bin: "M5 7h14M10 4h4M7 7l1 13h8l1-13",
  box: "M5 6h14v12H5z",
  brush: "M4 20q0-5 4-6l9-10 3 3-9 10q-1 4-7 3z",
  bucket: "M5 12l8-8 7 7-8 8zM9 4l5 5M20.5 15c2 3 0 5-1 5s-2-1.6 1-5z",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5",
  controls:
    "M8 3.5h8a4 4 0 0 1 0 8H8a4 4 0 0 1 0-8zM8 12.5h8a4 4 0 0 1 0 8H8a4 4 0 0 1 0-8zM16 7.5h.01M8 16.5h.01",
  cross: "M6 6l12 12M18 6L6 18",
  dusk: "M3 17h18M7 17a5 5 0 0 1 10 0M12 6v3M5.6 9.6l1.4 1.4M18.4 9.6L17 11M8 21h8",
  eraser: "M9 19l-5-5 9-9 7 7-7 7zM8.5 9.5l7 7M9 19h11",
  find: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5",
  flag: "M7 21V4l11 4-11 4",
  forward: "M9 5l7 7-7 7",
  gear: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1",
  globe:
    "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c-3 3-3 15 0 18M12 3c3 3 3 15 0 18",
  home: "M4 11l8-7 8 7v9h-5v-6H9v6H4z",
  keys: "M3 7h18v10H3zM7 11h.01M11 11h.01M15 11h.01M8 14h8",
  leave: "M10 4H4v16h6M9 12h12M16 7l5 5-5 5",
  line: "M5 19L19 5",
  moon: "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z",
  mute: "M4 9v6h4l5 4V5L8 9zM16 9.5l5 5M21 9.5l-5 5",
  oval: "M12 6c5 0 8 2.6 8 6s-3 6-8 6-8-2.6-8-6 3-6 8-6z",
  play: "M8 5v14l11-7z",
  plus: "M12 5v14M5 12h14",
  sound: "M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11",
  stop: "M7 7h10v10H7z",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M2.5 12h2M19.5 12h2M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4",
  undo: "M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10h-4",
  wifi: "M3.5 9.5a12 12 0 0 1 17 0M6.5 13a7.6 7.6 0 0 1 11 0M9.5 16.3a3.6 3.6 0 0 1 5 0M12 19.5h.01",
  wifiOff:
    "M3.5 9.5a12 12 0 0 1 17 0M6.5 13a7.6 7.6 0 0 1 11 0M9.5 16.3a3.6 3.6 0 0 1 5 0M12 19.5h.01M4 4l16 16",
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
