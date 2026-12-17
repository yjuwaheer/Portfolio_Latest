import React from "react";
// Components
import { COPIES } from "../demos";
import LiveApp from "../demos/LiveApp";
import { AllScreens, ScreenPicker, ScreenPicture } from "../demos/Screens";
import Icon from "../site/Icon";
import Next from "../site/Next";
import Window from "../site/Window";
// Context
import { useMemory } from "../../contexts/MemoryContext";
import { useSite } from "../../contexts/SiteContext";
// Data
import { Project } from "../../data/projects";
// Lib
import { BETWEEN, Layout, PROJECT } from "../../lib/layout";
import { pageAfter, titleOf } from "../../lib/routes";

const BOX = "M3 4.5h18v5H3zM5 9.5V20h14V9.5M10 13.5h4";
const CAP = "M1 9l11-5 11 5-11 5zM6 12v5q6 4 12 0v-5M22 10v6";

const FREE = "minmax(0, 1fr)";

// The words beside screenshots are as wide as the name of the project.
const NAME = `minmax(${BETWEEN.words}px, min-content)`;

interface Kind {
  // A phone, with or without screenshots on its left.
  standing: boolean;
  between: boolean;
  // How wide the project is, if it is anything else.
  width: number;
}

// Where the name, the words and the project itself go.
const gridOf = (
  { wide, phone }: Layout,
  { standing, between, width }: Kind
) => {
  if (!wide) return `"name" "words" "show" / ${FREE}`;
  if (between)
    return `"name aside show" auto "words aside show" ${FREE} / ${NAME} ${FREE} ${phone}px`;
  return standing
    ? `"name show" auto "words show" ${FREE} / ${FREE} ${phone}px`
    : `"name name" auto "words show" ${FREE} / ${FREE} ${width}px`;
};

interface MarkProps {
  icon: string;
  children: string;
}

const Mark = ({ icon, children }: MarkProps) => (
  <p className="flex items-center gap-[10px] font-bold">
    <Icon path={icon} className="h-[24px] w-[24px]" />
    {children}
  </p>
);

const ProjectPage = ({ project }: { project: Project }) => {
  const { layout } = useSite();
  // The project whose app is open. Opening another one closes it.
  const [opened, setOpened] = useMemory("live app", "");
  const { id, name, line, year, facts, href, action, live, screens } = project;
  const { wide } = layout;
  const next = pageAfter(project);
  const copy = COPIES[id];
  const standing = wide && !!copy?.phone;
  const between = standing && !!copy?.between && layout.between(name);
  const alone = wide && !(copy || live || screens);
  const { width, line: lineSize } = layout.place(name, screens?.shape);
  // With nothing beside them, the words take the room.
  const size = standing || alone ? layout.summary : lineSize;
  const large = wide && !!size;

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
    <>
      <div
        className="grid flex-none gap-[14px] wide:min-h-0 wide:flex-1"
        style={{
          gridTemplate: gridOf(layout, {
            standing,
            between,
            width: alone ? 0 : width,
          }),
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
            to={next}
            label={next === "home" ? "Home" : `Next, ${titleOf(next)}`}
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
            style={large ? { fontSize: size } : undefined}
          >
            {line}
          </p>
          <p
            className={`max-w-[34em] leading-[1.35] [text-wrap:pretty] ${small}`}
          >
            Made in {year} {facts}
          </p>
          {(project.archived || project.academic) && (
            <div className="flex flex-wrap gap-x-[28px] gap-y-[4px]">
              {project.archived && <Mark icon={BOX}>Archived project</Mark>}
              {project.academic && <Mark icon={CAP}>Academic project</Mark>}
            </div>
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
          {wide && !between && copy?.Aside && <copy.Aside />}
          {wide && screens && screens.list.length > 1 && (
            <ScreenPicker project={project} />
          )}
        </div>

        {between && copy?.Aside && (
          <div className="thumbnails-between [grid-area:aside]">
            <copy.Aside />
          </div>
        )}

        <div className="mt-[10px] min-h-0 min-w-0 [grid-area:show] wide:mt-0">
          {copy && <copy.App />}
          {live && (
            <LiveApp
              project={project}
              open={open}
              onOpen={() => setOpened(() => id)}
            />
          )}
          {screens &&
            (wide ? (
              <ScreenPicture project={project} />
            ) : (
              <AllScreens project={project} />
            ))}
        </div>
      </div>

      {!wide && copy?.Aside && (
        <div className="mt-[30px]">
          <p className="mb-[10px] text-[17px] font-bold">
            The screens of the real app
          </p>
          <copy.Aside />
        </div>
      )}
      {!wide && <Next to={next} />}
    </>
  );
};

export default ProjectPage;
