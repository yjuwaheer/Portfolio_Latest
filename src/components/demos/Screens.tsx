import React from "react";
// Components
import Thumbnails from "./Thumbnails";
import Icon from "../site/Icon";
// Context
import { useRecord } from "../../contexts/MemoryContext";
import { useSite } from "../../contexts/SiteContext";
// Data
import { Project, Screen } from "../../data/projects";
// Lib
import { prefersLessMotion } from "../../lib/motion";
// Styles
import "./demos.css";
import "./phones.css";

const PAUSE = "M6.5 5h4v14h-4zM13.5 5h4v14h-4z";
const PLAY = "M8 4.5v15l12-7.5z";

const START = { shown: 0, paused: false };

const useScreens = ({ id, screens }: Project) => {
  const [{ shown, paused }, change] = useRecord(`screens ${id}`, START);
  const still = prefersLessMotion();

  return {
    list: screens?.list || [],
    shown,
    change,
    paused: paused || still,
    // Whoever asked for less motion only gets the still picture.
    isFilm: (screen?: Screen) => !!screen?.paused && !still,
  };
};

interface PictureProps {
  project: Project;
  screen: Screen;
  className: string;
}

const Picture = ({ project, screen, className }: PictureProps) => {
  const { paused } = useScreens(project);
  const image = (paused && screen.paused) || screen.image;

  return (
    <div
      role="img"
      aria-label={screen.shows}
      className={`picture ${className}`}
      style={
        {
          "--shape": project.screens?.shape,
          backgroundImage: `url(${image})`,
        } as React.CSSProperties
      }
    />
  );
};

interface PauseProps {
  project: Project;
  className: string;
}

const Pause = ({ project, className }: PauseProps) => {
  const { paused, change } = useScreens(project);
  const says = paused ? "Play the film" : "Pause the film";

  return (
    <button
      type="button"
      aria-label={says}
      title={says}
      className={className}
      onClick={() => change((now) => ({ paused: !now.paused }))}
    >
      <Icon
        path={paused ? PLAY : PAUSE}
        className="h-[22px] w-[22px] fill-current"
        weight={0}
      />
    </button>
  );
};

// The picture that is picked below.
export const ScreenPicture = ({ project }: { project: Project }) => {
  const { list, shown } = useScreens(project);

  return (
    <div className="picture-room">
      <Picture project={project} screen={list[shown]} className="" />
    </div>
  );
};

interface PickerProps {
  project: Project;
  // All in one row, where there is little room.
  small?: boolean;
}

// Picks the picture, and stops it if it moves.
export const ScreenPicker = ({ project, small }: PickerProps) => {
  const { list, shown, isFilm, change } = useScreens(project);

  return (
    <div
      role="group"
      aria-label="Screens"
      className={`mt-auto flex ${
        small ? "pills-small" : "flex-wrap gap-[8px]"
      }`}
    >
      {list.map(({ name }, index) => (
        <button
          key={name}
          type="button"
          aria-pressed={index === shown}
          className="pill pill-outline"
          onClick={() => change({ shown: index })}
        >
          {name}
        </button>
      ))}
      {isFilm(list[shown]) && (
        <Pause
          project={project}
          className="pill pill-outline w-[44px] justify-center px-0"
        />
      )}
    </div>
  );
};

// The screen of a phone app that is picked below. On a wide screen it is in a phone.
export const PhoneScreen = ({ project }: { project: Project }) => {
  const { wide } = useSite().layout;
  const { list, shown } = useScreens(project);
  const screen = list[shown];
  if (!wide)
    return (
      <Picture project={project} screen={screen} className="picture-phone" />
    );

  return (
    <div className="phone-shell">
      <div
        role="img"
        aria-label={screen.shows}
        className="phone-glass"
        style={{
          backgroundImage: `url(${screen.image})`,
          backgroundSize: "100% 100%",
        }}
      />
    </div>
  );
};

// Picks the screen of a phone app.
export const PhoneScreenPicker = ({ project }: { project: Project }) => {
  const { list, shown, change } = useScreens(project);

  return (
    <Thumbnails
      screens={list.map(({ name, image }) => [name, image])}
      shown={shown}
      onPick={(index) => change({ shown: index })}
      shape={project.screens?.shape}
    />
  );
};

// On a phone: all the pictures, one below the other.
export const AllScreens = ({ project }: { project: Project }) => {
  const { list, isFilm } = useScreens(project);

  return (
    <div className="flex flex-col gap-[22px]">
      {list.map((screen) => (
        <div key={screen.name}>
          <Picture
            project={project}
            screen={screen}
            className="picture-whole"
          />
          {list.length > 1 && (
            <p className="caption">
              {screen.name}
              {isFilm(screen) && (
                // Larger than its icon, for a finger.
                <Pause project={project} className="-m-[11px] p-[11px]" />
              )}
            </p>
          )}
        </div>
      ))}
    </div>
  );
};
