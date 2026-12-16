import React from "react";
// Data
import { GlyphName, GLYPHS } from "../../data/glyphs";

interface Props {
  name: GlyphName;
  className?: string;
}

// An icon of one of the apps, as large as the type around it.
const Glyph = ({ name, className = "" }: Props) => {
  const { path, box, outline, evenOdd } = GLYPHS[name];

  return (
    <svg
      aria-hidden="true"
      viewBox={box}
      fill={outline ? "none" : "currentColor"}
      fillRule={evenOdd ? "evenodd" : undefined}
      stroke={outline ? "currentColor" : undefined}
      strokeWidth={outline ? 2 : undefined}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`glyph ${className}`}
    >
      <path d={path} />
    </svg>
  );
};

export default Glyph;
