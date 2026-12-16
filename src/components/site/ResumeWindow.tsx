import React from "react";
// Components
import Picture from "./Picture";
// Data
import { LINKS } from "../../data/site";
import { colorOf, lookOf } from "../../data/windows";

/** Looks like any other window, but opens the resume in a new tab. */
const ResumeWindow = () => (
  <a
    href={LINKS.resume}
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Resume"
    className="window window-out"
    style={{ backgroundColor: colorOf("resume") }}
  >
    <Picture look={lookOf("resume")} />
    <span aria-hidden="true" className="window-label">
      Resume
    </span>
  </a>
);

export default ResumeWindow;
