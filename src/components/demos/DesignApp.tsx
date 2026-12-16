import React, { useState } from "react";
// Components
import Glyph from "./Glyph";
import Phone, { Tab } from "./Phone";
import Thumbnails from "./Thumbnails";
// Context
import { useRecord } from "../../contexts/MemoryContext";
// Lib
import useTimer from "../../lib/useTimer";

// In the order of their logos in images/design-logos.webp.
const RESOURCES = [
  {
    name: "Glyphy",
    about: "Copy & paste glyphs with ease",
    kind: "Resources",
  },
  {
    name: "Zeplin",
    about: "Handoff designs with specs, assets and code snippets",
    kind: "Design Tools",
  },
  {
    name: "Ustwo.blog",
    about: "Digital products, services and companies. We learn through making.",
    kind: "Design News",
  },
  {
    name: "Frrames",
    about: "Mockups for browsers, software and mobile devices",
    kind: "Mockup Tools",
  },
  {
    name: "Duo",
    about: "Collection of colour combinations curated from the web",
    kind: "Color",
  },
  {
    name: "Abstract",
    about: "Version control for Sketch 💎",
    kind: "Design Tools",
  },
  {
    name: "Lottie",
    about: "Easily add high-quality animation to any native app",
    kind: "Design Tools",
  },
  {
    name: "Figma",
    about: "Design and collaborate all in the browser",
    kind: "Design Tools",
  },
];

const ALL = "All";
const KINDS = [
  ALL,
  "Resources",
  "Design Tools",
  "Design News",
  "Mockup Tools",
  "Color",
];

const TABS: Tab[] = [
  { name: "Home", icon: "homeSolid" },
  { name: "Favorites", icon: "heart" },
];
const SCREENS = TABS.map(
  ({ name }, index) =>
    [name, `/images/design${index + 1}.webp`] as [string, string]
);

const START = { tab: 0, kind: ALL, saved: ["Ustwo.blog"] };

const useDesignApp = () => useRecord("design", START);

// A copy of the Design App, made from its code and my screenshots of it.
const DesignApp = () => {
  const [{ tab, kind, saved }, change] = useDesignApp();
  const [loading, setLoading] = useState(false);
  const later = useTimer();
  const home = tab === 0;

  const shown = RESOURCES.filter((resource) =>
    home
      ? kind === ALL || resource.kind === kind
      : saved.includes(resource.name)
  );

  // The list fades for a moment while the app fetches it again.
  const pick = (next: string) => {
    change({ kind: next });
    setLoading(true);
    later(() => setLoading(false), 350);
  };

  const save = (name: string) =>
    change((now) => ({
      saved: now.saved.includes(name)
        ? now.saved.filter((one) => one !== name)
        : [...now.saved, name],
    }));

  return (
    <Phone
      className="design"
      width={411}
      time="10:17"
      signColor="#FFFFFF"
      tabs={TABS}
      bare
      shown={tab}
      onTab={(index) => change({ tab: index })}
      keys={
        <svg viewBox="0 0 411 48" fill="none" stroke="#B9B9B9" strokeWidth="2">
          <path d="M95 17l-7 7 7 7M313 16v16M321 16v16M329 16v16" />
          <rect x="198" y="16.5" width="15" height="15" rx="4" />
        </svg>
      }
    >
      {home ? (
        <div
          role="group"
          aria-label="Kinds"
          className="design-kinds"
          data-own-scroll="across"
        >
          {KINDS.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={kind === name}
              onClick={() => pick(name)}
            >
              {name}
            </button>
          ))}
        </div>
      ) : (
        <h2 className="design-title">
          <Glyph name="heartEyes" />
          Favorites
        </h2>
      )}

      <div
        className="design-list"
        data-own-scroll="down"
        style={{ opacity: loading ? 0.4 : undefined }}
      >
        {shown.map((resource) => {
          const { name, about } = resource;
          const kept = saved.includes(name);

          return (
            <div key={name} className="design-card">
              <i
                style={{
                  backgroundPositionX: `${
                    (RESOURCES.indexOf(resource) / (RESOURCES.length - 1)) * 100
                  }%`,
                }}
              />
              <div>
                <h4>{name}</h4>
                <p>{about}</p>
                <small>{resource.kind}</small>
              </div>
              {home && (
                <button
                  type="button"
                  aria-pressed={kept}
                  aria-label={`${kept ? "Remove" : "Keep"} ${name}`}
                  onClick={() => save(name)}
                >
                  <Glyph name={kept ? "bookmark" : "bookmarkOutline"} />
                </button>
              )}
            </div>
          );
        })}
        {!shown.length && <p className="design-none">- No favorites yet -</p>}
      </div>
    </Phone>
  );
};

export const DesignThumbnails = () => {
  const [{ tab }, change] = useDesignApp();

  return (
    <Thumbnails
      screens={SCREENS}
      shown={tab}
      onPick={(index) => change({ tab: index })}
    />
  );
};

export default DesignApp;
