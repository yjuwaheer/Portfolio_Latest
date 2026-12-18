import React from "react";
// Components
import Icon, { TowerMark } from "./Icon";
import ProgramArt from "./ProgramArt";
// Context
import { useScreen } from "../../contexts/LaptopContext";
// Lib
import { isProgram, ProgramId } from "../../lib/laptop/programs";

// Notifications, at the top right of the screen.
const Notifications = () => {
  const { computer, state } = useScreen();

  return (
    <div className="os-notices" role="region" aria-label="Notifications" aria-live="polite">
      {state.banners.map((notice) => (
        <div key={notice.id} className="os-notice">
          <button
            type="button"
            className="os-notice-main"
            onClick={() => {
              computer.dismiss(notice.id);
              if (isProgram(notice.app)) computer.start(notice.app);
            }}
          >
            <span className="os-notice-art">
              {notice.app === "laptop" ? (
                <span className="os-notice-mark">
                  <TowerMark />
                </span>
              ) : (
                <ProgramArt id={notice.app as Exclude<ProgramId, "about">} />
              )}
            </span>
            <span>
              <b>{notice.title}</b>
              <span>{notice.text}</span>
            </span>
          </button>
          <button
            type="button"
            className="os-notice-close"
            aria-label="Dismiss"
            onClick={() => computer.dismiss(notice.id)}
          >
            <Icon name="cross" size={14} thickness={2.4} />
          </button>
          {notice.actions && (
            <div className="os-notice-actions">
              {notice.actions.map(({ name, act }) => (
                <button
                  key={name}
                  type="button"
                  className="os-button"
                  onClick={() => {
                    computer.dismiss(notice.id);
                    act?.();
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default Notifications;
