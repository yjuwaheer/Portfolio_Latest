import React from "react";
// Context
import { useSite } from "../../contexts/SiteContext";
// Styles
import "./demos.css";

interface Props {
  // As [name, image], in the order of the app's own tabs.
  screens: [string, string][];
  shown: number;
  onPick: (index: number) => void;
  // For pictures without a phone around them: their width over their height.
  shape?: number;
}

// With more than three of them, they can stand in two rows.
const ROWS: Record<number, string> = { 4: "four", 5: "five" };

// Screenshots of an app. Pressing one opens that screen beside them.
const Thumbnails = ({ screens, shown, onPick, shape }: Props) => (
  <div
    className={`${
      useSite().layout.wide ? "thumbnails" : "thumbnails-below"
    } ${shape ? "thumbnails-lined" : ""}`}
    style={
      { "--shape": shape, "--count": screens.length } as React.CSSProperties
    }
  >
    <div
      role="group"
      aria-label="Screens"
      className={ROWS[screens.length]}
    >
      {screens.map(([name, image], index) => (
        <button
          key={name}
          type="button"
          aria-current={index === shown || undefined}
          onClick={() => onPick(index)}
        >
          <img src={image} alt="" draggable={false} />
          {name}
        </button>
      ))}
    </div>
  </div>
);

export default Thumbnails;
