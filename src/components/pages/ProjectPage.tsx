import React from "react";
// Components
import { COPIES } from "../demos";
import LiveApp from "../demos/LiveApp";
import {
  AllScreens,
  PhoneScreen,
  PhoneScreenPicker,
  ScreenPicker,
  ScreenPicture,
} from "../demos/Screens";
import Downloads, { useDownloaded } from "./Downloads";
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

// The least height under the name of an app, for what goes with its downloads.
const ROOM = {
  desk: { line: 400, reason: 450, facts: 450, large: 640 },
  // The words beside a phone have more of the width.
  phone: { line: 360, reason: 400, facts: 0, large: 0 },
};

interface Kind {
  // How wide the phone is, if it is one. It can have screenshots on its left.
  standing: number;
  between: boolean;
  // How wide the project is, if it is anything else.
  width: number;
}

// Where the name, the words and the project itself go.
const gridOf = (
  { wide }: Layout,
  { standing, between, width }: Kind
) => {
  if (!wide) return `"name" "words" "show" / ${FREE}`;
  if (between)
    return `"name aside show" auto "words aside show" ${FREE} / ${NAME} ${FREE} ${standing}px`;
  return standing
    ? `"name show" auto "words show" ${FREE} / ${FREE} ${standing}px`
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
  const [downloaded] = useDownloaded(project);
  const { id, name, line, year, facts, href, action, live, screens } = project;
  const { wide } = layout;
  const next = pageAfter(project);
  const copy = COPIES[id];
  const phonePictures = screens?.phone ? screens : undefined;
  const standing = !wide
    ? 0
    : phonePictures
      ? layout.phoneAround(phonePictures.shape)
      : copy?.phone
        ? layout.phone
        : 0;
  const thumbnails = phonePictures ? (
    <PhoneScreenPicker project={project} />
  ) : (
    copy?.Aside && <copy.Aside />
  );
  const count = phonePictures?.list.length || copy?.screenshots || 0;
  // They stand beside the phone where there is room, and under the words otherwise.
  const between = !!thumbnails && layout.between(name, standing, count);
  const alone = wide && !(copy || live || screens);
  const place = layout.place(name, screens?.shape);
  const room = wide && project.downloads ? place.height : Infinity;
  const least = standing ? ROOM.phone : ROOM.desk;
  // With nothing beside them, the words take the room.
  const size = standing || alone ? layout.summary : place.line;
  const large = wide && !!size && room > least.large;
  // How to open a download takes the place of the facts.
  const told = wide && !!downloaded;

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
            width: alone ? 0 : place.width,
          }),
          gap: wide ? `${PROJECT.down}px ${PROJECT.across}px` : undefined,
        }}
      >
        <h1
          className="display whitespace-nowrap leading-none [grid-area:name]"
          style={{
            fontSize: layout.project(
              name,
              standing && standing + PROJECT.across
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
          {!(told && room < least.line) && (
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
          )}
          {!told && room > least.facts && (
            <p
              className={`max-w-[34em] leading-[1.35] [text-wrap:pretty] ${small}`}
            >
              Made in {year} {facts}
            </p>
          )}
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
          <Downloads project={project} brief={room <= least.reason} />
          {note && (
            <p
              role="status"
              className={`max-w-[34em] leading-[1.35] [text-wrap:pretty] ${small}`}
            >
              {note}
            </p>
          )}
          {wide && !between && thumbnails}
          {wide && !phonePictures && screens && screens.list.length > 1 && (
            <ScreenPicker project={project} small={room < least.facts} />
          )}
        </div>

        {between && (
          <div className="thumbnails-between [grid-area:aside]">
            {thumbnails}
          </div>
        )}

        <div
          className="mt-[10px] min-h-0 min-w-0 [grid-area:show] wide:mt-0"
          style={{ height: layout.phoneHeight(standing, phonePictures?.shape) }}
        >
          {copy && <copy.App />}
          {live && (
            <LiveApp
              project={project}
              open={open}
              onOpen={() => setOpened(() => id)}
            />
          )}
          {screens &&
            (phonePictures ? (
              <PhoneScreen project={project} />
            ) : wide ? (
              <ScreenPicture project={project} />
            ) : (
              <AllScreens project={project} />
            ))}
        </div>
      </div>

      {!wide && thumbnails && (
        <div className="mt-[30px]">
          <p className="mb-[10px] text-[17px] font-bold">
            {phonePictures ? "Its screens" : "The screens of the real app"}
          </p>
          {thumbnails}
        </div>
      )}
      {!wide && <Next to={next} />}
    </>
  );
};

export default ProjectPage;
