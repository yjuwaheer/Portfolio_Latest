import React from "react";

// The colour of a status.
const Dot = ({ className }: { className: string }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 8 16"
    fill="currentColor"
    className={`glyph ${className}`}
  >
    <path d="M0 8a4 4 0 1 1 8 0 4 4 0 0 1-8 0z" />
  </svg>
);

export default Dot;
