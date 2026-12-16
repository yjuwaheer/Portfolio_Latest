import React from "react";
// Components
import Glyph from "../Glyph";
// Data
import { MAIN_STEP, THEMES, useTracker } from "./state";

const TABS = ["General", "User"];

// On each tab, as [name, example].
const FIELDS = [
  [
    ["Organization", "e.g.  123Company ltd."],
    ["Category", "e.g.  Service Centre"],
  ],
  [
    ["Name", "e.g.  John Doe"],
    ["Email", "e.g.  johndoe@email.com"],
    ["Address", "e.g.  123 Main Rd, City"],
    ["Phone", "e.g.  51114444"],
  ],
];

const BOX = "h-8 w-52 rounded-md bg-white p-2 shadow";
const TITLE = "mb-1 text-lg font-semibold";

const Settings = ({ onSay }: { onSay: (message: string) => void }) => {
  const [{ settingsTab, showTime, details }, change] = useTracker();

  return (
    <div className="flex flex-col p-5">
      <div className="mb-7 text-xl font-bold text-tracker-900">Settings</div>
      <div className="mb-5 flex border-b">
        {TABS.map((name, index) => (
          <button
            key={name}
            type="button"
            aria-pressed={index === settingsTab}
            className={`rounded-sm px-2 font-medium text-gray-600 hover:bg-tracker-200 ${
              index === settingsTab ? "bg-tracker-200" : ""
            }`}
            onClick={() => change({ settingsTab: index })}
          >
            {name}
          </button>
        ))}
      </div>

      {settingsTab === 0 && (
        <>
          <div className="mb-6">
            <div className={TITLE}>Theme</div>
            <div className={`flex justify-evenly ${BOX}`}>
              {Object.keys(THEMES).map((theme) => (
                <button
                  key={theme}
                  type="button"
                  aria-label={`Theme ${theme}`}
                  className="mx-1 hover:scale-[1.15]"
                  style={{ color: THEMES[theme][MAIN_STEP] }}
                  onClick={() => {
                    change({ theme });
                    onSay("Theme updated");
                  }}
                >
                  <Glyph name="circle" />
                </button>
              ))}
            </div>
          </div>
          <div className="mb-6">
            <div className={TITLE}>Display Time</div>
            <label className={`inline-flex cursor-pointer items-center ${BOX}`}>
              <input
                type="checkbox"
                className="tracker-check h-5 w-5 text-tracker-600 shadow-sm"
                checked={showTime}
                onChange={() => change({ showTime: !showTime })}
              />
              <span className="ml-2 font-medium text-gray-500">Show Time</span>
            </label>
          </div>
        </>
      )}

      {FIELDS[settingsTab].map(([name, example]) => (
        <label key={name} className="mb-6 block">
          <span className={`block ${TITLE}`}>{name}</span>
          <input
            type="text"
            placeholder={example}
            className={`tracker-field ${BOX}`}
            value={details[name] || ""}
            onChange={({ target }) =>
              change((now) => ({
                details: { ...now.details, [name]: target.value },
              }))
            }
          />
        </label>
      ))}
    </div>
  );
};

export default Settings;
