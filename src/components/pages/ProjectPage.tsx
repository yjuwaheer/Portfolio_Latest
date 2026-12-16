import React from "react";
// Components
import { COPIES } from "../demos";
import LiveApp from "../demos/LiveApp";
import { ScreenPicker, ScreenPicture } from "../demos/Screens";
import Icon from "../site/Icon";
import Window from "../site/Window";
// Context
import { useMemory } from "../../contexts/MemoryContext";
import { useSite } from "../../contexts/SiteContext";
// Data
import { Project, projectAfter } from "../../data/projects";
// Lib
import { Layout, PROJECT } from "../../lib/layout";

const CAP = "M1 9l11-5 11 5-11 5zM6 12v5q6 4 12 0v-5M22 10v6";

const FREE = "minmax(0, 1fr)";

// Where the name, the words and the project itself go.
const gridOf = ({ wide, phone }: Layout, standing: boolean) => {
  if (!wide) return `"name" auto "words" auto "show" ${FREE} / ${FREE}`;
  return standing
    ? `"name show" auto "words show" ${FREE} / ${FREE} ${phone}px`
    : `"name name" auto "words show" ${FREE} / ${PROJECT.words}px ${FREE}`;
};

const ProjectPage = ({ project }: { project: Project }) => {
  const { layout } = useSite();
  // The project whose app is open. Opening another one closes it.
  const [opened, setOpened] = useMemory("live app", "");
  const { id, name, line, facts, href, action, live, screens } = project;
  const { wide } = layout;
  const next = projectAfter(id);
  const copy = COPIES[id];
  const standing = wide && !!copy?.phone;
  // With nothing beside them, the words take the room.
  const large = wide && (standing || !(copy || live || screens));

  // Where the app opens in the page, the button does that.
  const opens = wide && !!live;
  const open = opens && opened === id;
  const links: [string, string][] = [
    ...(opens && href && action ? [[action, href] as [string, string]] : []),
    ...(project.links || []),
  ];
  const note = open
    ? "The real app is open. To move on, scroll anywhere outside it."
    : wide
      ? project.note
      : project.phoneNote;
  const small = large ? "copy" : "text-[15px] wide:text-[17px]";

  return (
    <div
      className="grid min-h-0 flex-1 gap-[12px]"
      style={{
        gridTemplate: gridOf(layout, standing),
        gap: wide ? `${PROJECT.down}px ${PROJECT.across}px` : undefined,
      }}
    >
      <h1
        className="display whitespace-nowrap leading-none [grid-area:name]"
        style={{
          fontSize: layout.project(
            name,
            standing ? layout.phone + PROJECT.across : 0
          ),
        }}
      >
        {name}
        <Window
          to={next ? next.id : "home"}
          label={next ? `Next, ${next.name}` : "Home"}
          main
        />
      </h1>

      <div className="flex min-w-0 flex-col items-start gap-[10px] [grid-area:words] wide:gap-[16px]">
        <p
          className={`[text-wrap:pretty] ${
            large
              ? "display max-w-[15em] leading-none"
              : "text-[17px] font-bold leading-[1.25] wide:text-[25px] wide:leading-[1.16] wide:tracking-[-0.005em]"
          }`}
          style={large ? { fontSize: layout.summary } : undefined}
        >
          {line}
        </p>
        <p
          className={`max-w-[34em] leading-[1.35] [text-wrap:pretty] ${small}`}
        >
          {facts}
        </p>
        {project.academic && (
          <p className="flex items-center gap-[10px] font-bold">
            <Icon path={CAP} className="h-[24px] w-[24px]" />
            Academic project
          </p>
        )}
        {(href || links.length > 0) && (
          <div className="flex flex-wrap items-center gap-x-[20px] gap-y-[4px]">
            {opens ? (
              <button
                type="button"
                aria-pressed={open}
                className="button"
                onClick={() => setOpened(() => (open ? "" : id))}
              >
                {open ? "Close it" : "Use it here"}
              </button>
            ) : (
              href && (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="button"
                >
                  {action}
                </a>
              )
            )}
            {links.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-[20px] gap-y-[4px]">
                {links.map(([label, address]) => (
                  <a
                    key={label}
                    href={address}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-link underline decoration-2 underline-offset-[5px]"
                  >
                    {label}
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
        {note && (
          <p
            role="status"
            className={`max-w-[34em] leading-[1.35] [text-wrap:pretty] ${small}`}
          >
            {note}
          </p>
        )}
        {wide && copy?.Aside && <copy.Aside />}
        {screens && <ScreenPicker project={project} />}
      </div>

      <div className="min-h-0 min-w-0 [grid-area:show]">
        {copy && <copy.App />}
        {live && (
          <LiveApp
            project={project}
            open={open}
            onOpen={() => setOpened(() => id)}
          />
        )}
        {screens && <ScreenPicture project={project} />}
      </div>
    </div>
  );
};

export default ProjectPage;
