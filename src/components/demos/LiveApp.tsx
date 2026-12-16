import React, { useEffect, useState } from "react";
// Context
import { useSite } from "../../contexts/SiteContext";
// Data
import { Project } from "../../data/projects";
// Styles
import "./demos.css";

// The shape of the pictures: their width over their height.
const WIDE_SHAPE = 1.7805;
const PHONE_SHAPE = 0.78;
const BORDER = 8;

// What an app may do here. Leaving for another page is not on the list.
const ALLOWED =
  "allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-downloads";

// How often to look whether an app is awake, and when to stop waiting for it.
const LOOK_EVERY = 3000;
const LONGEST_WAIT = 120000;

/**
 * Wakes an app up, and tells once it is. Until then its host would show a page
 * of its own in its place.
 */
const useAwake = (wakeSign?: string) => {
  const [awake, setAwake] = useState(!wakeSign);

  useEffect(() => {
    if (!wakeSign) return;
    const wake = () => setAwake(true);
    const limit = window.setTimeout(wake, LONGEST_WAIT);
    let next = 0;
    const picture = new Image();
    const look = () => {
      // A new address every time, so that the answer is new as well.
      picture.src = `${wakeSign}?${Date.now()}`;
    };
    picture.onload = wake;
    picture.onerror = () => {
      next = window.setTimeout(look, LOOK_EVERY);
    };
    look();

    return () => {
      picture.onload = null;
      picture.onerror = null;
      window.clearTimeout(limit);
      window.clearTimeout(next);
    };
  }, [wakeSign]);

  return awake;
};

interface WindowProps {
  project: Project;
  // How large the app is drawn, next to its real size.
  scale: number;
}

// The app's own site, in a window as wide as it needs.
const AppWindow = ({ project, scale }: WindowProps) => {
  const { name, href, live } = project;
  const [loaded, setLoaded] = useState(false);
  const awake = useAwake(live?.wakeSign);

  return (
    <>
      {awake && (
        <iframe
          title={name}
          src={href}
          sandbox={ALLOWED}
          allow="fullscreen; clipboard-write"
          className={`absolute top-0 left-0 max-w-none origin-top-left ${
            loaded ? "bg-white" : ""
          }`}
          style={{
            width: live?.width,
            height: `calc(100% / ${scale})`,
            transform: `scale(${scale})`,
          }}
          onLoad={() => setLoaded(true)}
        />
      )}
      {live?.wakeSign && !loaded && (
        <p
          role="status"
          className="absolute inset-0 flex items-center justify-center bg-white text-[20px] font-bold leading-[1.3]"
        >
          Waking it up. This can take a minute.
        </p>
      )}
    </>
  );
};

interface Props {
  project: Project;
  open: boolean;
  onOpen: () => void;
}

// The real app. A picture of it until you open it, and on a phone only that.
const LiveApp = ({ project, open, onOpen }: Props) => {
  const { layout } = useSite();
  const { name, live } = project;
  if (!live) return null;

  if (!layout.wide) {
    return (
      <div className="picture-room">
        <div
          role="img"
          aria-label={`The real ${name}`}
          className="picture picture-across"
          style={
            {
              "--shape": PHONE_SHAPE,
              backgroundImage: `url(${live.phoneImage})`,
            } as React.CSSProperties
          }
        />
      </div>
    );
  }

  const room = layout.frame(name);
  const width = Math.min(
    room.width + BORDER,
    (room.height + BORDER) * WIDE_SHAPE
  );
  const look = {
    "--shape": WIDE_SHAPE,
    width,
    backgroundImage: `url(${live.image})`,
  } as React.CSSProperties;

  return open ? (
    <div className="picture" style={look}>
      <AppWindow project={project} scale={(width - BORDER) / live.width} />
    </div>
  ) : (
    <button
      type="button"
      aria-label={`Use the ${name} here`}
      className="picture"
      style={look}
      onClick={onOpen}
    />
  );
};

export default LiveApp;
