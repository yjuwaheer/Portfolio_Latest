import React from "react";
// Components
import ProjectList, { Entry, Hint } from "./ProjectList";
// Context
import { useSite } from "../../contexts/SiteContext";
// Data
import { CURRENT } from "../../data/projects";
import { ARCHIVE } from "../../data/text";

const Projects = () => {
  const { projects, wide } = useSite().layout;

  return (
    <ProjectList title="Projects" projects={CURRENT} size={projects}>
      <div className="mt-[18px] wide:mt-0 wide:flex wide:items-center wide:justify-between wide:gap-[40px]">
        <Hint />
        <div>
          <p
            className="display leading-[1.02]"
            style={{ fontSize: wide ? 68 : projects }}
          >
            <Entry id="archive" line={ARCHIVE.line} />
          </p>
          {!wide && (
            <p className="text-[17px] leading-[1.35]">{ARCHIVE.line}</p>
          )}
        </div>
      </div>
    </ProjectList>
  );
};

export default Projects;
