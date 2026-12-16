import React from "react";

interface Props {
  /** Drawn on a 24 by 24 grid. */
  path: string;
  className: string;
  weight?: number;
}

const Icon = ({ path, className, weight = 2.2 }: Props) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={weight}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d={path} />
  </svg>
);

export default Icon;
