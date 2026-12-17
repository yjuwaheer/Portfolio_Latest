import React from "react";
// Components
import PageLink from "../site/PageLink";
import Window from "../site/Window";
// Context
import { useSite } from "../../contexts/SiteContext";
// Data
import { PROJECTS } from "../../data/projects";

const Projects = () => {
  const { layout, hint, setHint, peek, unpeek } = useSite();
  const { wide } = layout;

  return (
    <div className="flex flex-1 flex-col justify-between gap-[14px]">
      <h1 className="display text-[26px] leading-[1.2]">Projects</h1>

      <p
        className="display leading-[1.02]"
        style={{ fontSize: layout.projects }}
      >
        {PROJECTS.map(({ id, name, line }, index) => {
          const look = () => {
            setHint(line);
            peek(id);
          };
          return (
            <span
              key={id}
              className="mb-[18px] block wide:mb-0 wide:inline"
            >
              <span className="whitespace-nowrap">
                <PageLink
                  to={id}
                  className="name-link"
                  onPointerEnter={look}
                  onPointerLeave={unpeek}
                  onFocus={look}
                  onBlur={unpeek}
                >
                  {name}
                </PageLink>
                <Window
                  to={id}
                  main={index === 0}
                  onLook={() => setHint(line)}
                />
              </span>{" "}
              {!wide && (
                <span className="block text-[17px] font-normal leading-[1.35] tracking-normal [font-stretch:88%]">
                  {line}
                </span>
              )}
            </span>
          );
        })}
      </p>

      {wide && (
        <p
          aria-live="polite"
          className="copy min-h-[2.7em] max-w-[62ch] leading-[1.35]"
        >
          {hint || "Point at a window to look inside. Press it to go in."}
        </p>
      )}
    </div>
  );
};

export default Projects;
