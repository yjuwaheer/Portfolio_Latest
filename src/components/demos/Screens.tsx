import React from "react";
// Components
import Icon from "../site/Icon";
// Context
import { useRecord } from "../../contexts/MemoryContext";
// Data
import { Project, Screen } from "../../data/projects";
// Lib
import { prefersLessMotion } from "../../lib/motion";
// Styles
import "./demos.css";

const PAUSE = "M6.5 5h4v14h-4zM13.5 5h4v14h-4z";
const PLAY = "M8 4.5v15l12-7.5z";

const START = { shown: 0, paused: false };

const useScreens = ({ id, screens }: Project) => {
  const [{ shown, paused }, change] = useRecord(`screens ${id}`, START);
  const list = screens?.list || [];
  const screen: Screen | undefined = list[shown];
  const still = prefersLessMotion();

  return {
    list,
    screen,
    shown,
    change,
    paused: paused || still,
    // Whoever asked for less motion only gets the still picture.
    film: !!screen?.paused && !still,
  };
};

// The picture that is picked below.
export const ScreenPicture = ({ project }: { project: Project }) => {
  const { screen, paused } = useScreens(project);
  if (!screen) return null;
  const image = (paused && screen.paused) || screen.image;

  return (
    <div className="picture-room">
      <div
        role="img"
        aria-label={screen.shows}
        className="picture"
        style={
          {
            "--shape": project.screens?.shape,
            backgroundImage: `url(${image})`,
          } as React.CSSProperties
        }
      />
    </div>
  );
};

// Picks the picture, and stops it if it moves.
export const ScreenPicker = ({ project }: { project: Project }) => {
  const { list, shown, paused, film, change } = useScreens(project);
  const says = paused ? "Play the film" : "Pause the film";

  return (
    <div
      role="group"
      aria-label="Screens"
      className="flex flex-wrap gap-[8px] wide:mt-auto"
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
      {film && (
        <button
          type="button"
          aria-label={says}
          title={says}
          className="pill pill-outline w-[44px] justify-center px-0"
          onClick={() => change((now) => ({ paused: !now.paused }))}
        >
          <Icon
            path={paused ? PLAY : PAUSE}
            className="h-[22px] w-[22px] fill-current"
            weight={0}
          />
        </button>
      )}
    </div>
  );
};
