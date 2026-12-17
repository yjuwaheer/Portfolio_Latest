import React, { useEffect, useState } from "react";
// Components
import AppFrame from "../AppFrame";
import Dashboard from "./Dashboard";
import DeskWindows from "../DeskWindows";
import Dialog from "./Dialog";
import Glyph from "../Glyph";
import Projects from "./Projects";
import Settings from "./Settings";
import Tasks from "./Tasks";
// Context
import { useSite } from "../../../contexts/SiteContext";
// Data
import { GlyphName } from "../../../data/glyphs";
import { themeStyle, useTracker } from "./state";
// Lib
import useTimer from "../../../lib/useTimer";
// Styles
import "./tracker.css";

const NAME = "Tracker App";
// The smallest window in which everything fits, and the height it is drawn for.
const NARROWEST = 995;
const HEIGHT = 717;
// The height of that window on a phone.
const LOWEST = 630;

const PAGES: { name: string; icon: GlyphName }[] = [
  { name: "Dashboard", icon: "home" },
  { name: "Tasks", icon: "tasks" },
  { name: "Projects", icon: "board" },
  { name: "Settings", icon: "gear" },
];
// Each of them with nothing open over it.
const WINDOWS = PAGES.map(({ name }, page) => ({
  title: name,
  at: { page, menu: 0, dialog: "" as const },
}));

const Logo = () => (
  <svg aria-hidden="true" viewBox="0 0 48 48" className="glyph text-4xl">
    <path
      fill="#3F51B5"
      d="M17.8 18.1l-7.4 7.3-4.2-4.1L4 23.5l6.4 6.4 9.6-9.6zM17.8 5.1l-7.4 7.3-4.2-4.1L4 10.5l6.4 6.4L20 7.3zM17.8 31.1l-7.4 7.3-4.2-4.1L4 36.5l6.4 6.4 9.6-9.6z"
    />
    <path fill="#90CAF9" d="M24 22h20v4H24zM24 9h20v4H24zM24 35h20v4H24z" />
  </svg>
);

const Clock = () => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="mr-3 rounded-lg border border-gray-300 bg-gray-100 px-3 text-lg font-medium text-gray-400">
      {now.toLocaleTimeString("en-US")}
    </div>
  );
};

const Sidebar = () => {
  const [{ page }, change] = useTracker();

  return (
    <nav
      aria-label={NAME}
      className="flex w-1/5 flex-col justify-between bg-white"
    >
      <div>
        <div className="mb-4 flex h-24 items-center justify-center bg-gray-50">
          <Logo />
        </div>
        {PAGES.map(({ name, icon }, index) => (
          <button
            key={name}
            type="button"
            aria-current={index === page ? "page" : undefined}
            className={`my-2 mx-3 flex w-[calc(100%-1.5rem)] items-center rounded-xl py-2 px-3 font-semibold hover:bg-tracker-500 hover:text-white ${
              index === page ? "bg-tracker-500 text-white" : "text-gray-600"
            }`}
            onClick={() => change({ page: index, menu: 0 })}
          >
            <Glyph name={icon} />
            <span className="pl-1">{name}</span>
          </button>
        ))}
      </div>
      <div className="mb-3 text-center text-xs font-medium text-gray-300">
        ©{new Date().getFullYear()} BridgeSS
        <span className="text-gray-200"> | v1.0.0</span>
      </div>
    </nav>
  );
};

const TopBar = () => {
  const [{ showTime }, change] = useTracker();

  return (
    <div className="flex items-center justify-between border-b border-tracker-100 px-5 py-2 shadow-sm">
      <button
        type="button"
        className="flex w-52 items-center rounded-md border bg-gray-50 px-2 py-1 text-gray-400 shadow hover:text-gray-500"
        onClick={() => change({ dialog: "Search", search: "" })}
      >
        <Glyph name="search" className="mr-2 text-xl" />
        <span className="font-medium">Search...</span>
      </button>
      <div className="flex items-center">
        {showTime && <Clock />}
        <svg
          aria-hidden="true"
          viewBox="0 0 128 128"
          fill="#FFFFFF"
          className="h-8 w-8 flex-none rounded-full bg-[#A0AEC0]"
        >
          <path d="M103 102.139C93.094 111.92 79.35 118 64.164 118 48.806 118 34.929 111.768 25 101.789V95.2C25 86.81 31.981 80 40.6 80h46.8C96.019 80 103 86.81 103 95.2z" />
          <path d="M63.996 24C51.294 24 41 34.294 41 46.996 41 59.706 51.294 70 63.996 70 76.699 70 87 59.706 87 46.996 87 34.294 76.699 24 63.996 24" />
        </svg>
      </div>
    </div>
  );
};

// Everything inside its window, which is "width" pixels wide.
const Inside = ({ width }: { width: number }) => {
  const [{ page, dialog }] = useTracker();
  const [toast, setToast] = useState("");
  const later = useTimer();

  const say = (message: string) => {
    setToast(message);
    later(() => setToast(""), 3500);
  };

  return (
    <>
      <div className="h-full" data-own-scroll="down">
        <div className="flex min-h-full bg-tracker-50">
          <Sidebar />
          <div className="flex w-full min-w-0 flex-col">
            <TopBar />
            {page === 0 && <Dashboard width={width} />}
            {page === 1 && <Tasks />}
            {page === 2 && <Projects onSay={say} />}
            {page === 3 && <Settings onSay={say} />}
          </div>
        </div>
      </div>

      {dialog && <Dialog onSay={say} />}

      <div role="status" className="absolute top-4 right-4 z-[70]">
        {toast && (
          <div className="tracker-toast">
            <Glyph name="check" />
            {toast}
          </div>
        )}
      </div>
    </>
  );
};

// A copy of the Tracker App, made from its code and my screenshots of it.
const TrackerApp = () => {
  const { layout } = useSite();
  const [{ theme }, change] = useTracker();
  const look = { className: "tracker", style: themeStyle(theme) };

  if (!layout.wide)
    return (
      <DeskWindows
        app="tracker"
        pages={WINDOWS}
        width={NARROWEST}
        height={LOWEST}
        onOpen={change}
        {...look}
      >
        <Inside width={NARROWEST} />
      </DeskWindows>
    );

  const room = layout.frame(NAME);
  const scale = Math.max(0.66, Math.min(0.86, room.height / HEIGHT));

  return (
    <AppFrame scale={scale} {...look}>
      <Inside width={Math.max(NARROWEST, Math.floor(room.width / scale))} />
    </AppFrame>
  );
};

export default TrackerApp;
