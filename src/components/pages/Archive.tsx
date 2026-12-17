import React from "react";
// Components
import ProjectList, { Hint } from "./ProjectList";
// Context
import { useSite } from "../../contexts/SiteContext";
// Data
import { ARCHIVED } from "../../data/projects";
import { ARCHIVE } from "../../data/text";

// The older projects, one window deeper than the new ones.
const Archive = () => {
  const { archive } = useSite().layout;

  return (
    <ProjectList title={ARCHIVE.title} projects={ARCHIVED} size={archive}>
      <Hint />
    </ProjectList>
  );
};

export default Archive;
