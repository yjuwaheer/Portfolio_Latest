import React from "react";
// Components
import PageLink from "../site/PageLink";
import Window from "../site/Window";
// Context
import { useSite } from "../../contexts/SiteContext";
// Data
import { Project } from "../../data/projects";
// Lib
import { titleOf } from "../../lib/routes";

interface EntryProps {
  id: string;
  line: string;
  main?: boolean;
}

// The name of a page and its window. Pointing at either one shows the line.
export const Entry = ({ id, line, main }: EntryProps) => {
  const { setHint, peek, unpeek } = useSite();

  const look = () => {
    setHint(line);
    peek(id);
  };

  return (
    <span className="whitespace-nowrap">
      <PageLink
        to={id}
        className="name-link"
        onPointerEnter={look}
        onPointerLeave={unpeek}
        onFocus={look}
        onBlur={unpeek}
      >
        {titleOf(id)}
      </PageLink>
      <Window to={id} main={main} onLook={() => setHint(line)} />
    </span>
  );
};

// The line of whatever you point at, on a wide screen.
export const Hint = () => {
  const { layout, hint } = useSite();
  if (!layout.wide) return null;

  return (
    <p
      aria-live="polite"
      className="copy min-h-[2.7em] max-w-[62ch] leading-[1.35]"
    >
      {hint || "Point at a window to look inside. Press it to go in."}
    </p>
  );
};

interface Props {
  title: string;
  projects: Project[];
  size: number;
  // What comes after the names.
  children: React.ReactNode;
}

const ProjectList = ({ title, projects, size, children }: Props) => {
  const { wide } = useSite().layout;

  return (
    <div className="flex flex-1 flex-col gap-[14px] wide:justify-between">
      <h1 className="display text-[26px] leading-[1.2]">{title}</h1>

      <p className="display leading-[1.02]" style={{ fontSize: size }}>
        {projects.map(({ id, line }, index) => (
          <span key={id} className="mb-[18px] block wide:mb-0 wide:inline">
            <Entry id={id} line={line} main={index === 0} />{" "}
            {!wide && (
              <span className="block text-[17px] font-normal leading-[1.35] tracking-normal [font-stretch:88%]">
                {line}
              </span>
            )}
          </span>
        ))}
      </p>

      {children}
    </div>
  );
};

export default ProjectList;
