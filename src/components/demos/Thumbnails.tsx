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
}

// My screenshots of an app. Pressing one opens that screen in the copy of it.
const Thumbnails = ({ screens, shown, onPick }: Props) => (
  <div className={useSite().layout.wide ? "thumbnails" : "thumbnails-below"}>
    <div role="group" aria-label="Screens">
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
