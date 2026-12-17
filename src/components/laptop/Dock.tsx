import React from "react";
// Components
import ProgramArt from "./ProgramArt";
// Context
import { useScreen } from "../../contexts/LaptopContext";
// Lib
import { trashMenu } from "../../lib/laptop/menus";
import { DOCK, PROGRAMS } from "../../lib/laptop/programs";

// The programs, at the bottom of the screen. On a phone they are the desktop.
const Dock = () => {
  const { computer, state, wide } = useScreen();

  return (
    <nav className="os-dock" aria-label="Programs">
      <div>
        {DOCK.map((id) => {
          const { name } = PROGRAMS[id];
          const open = state.windows.some((window) => window.id === id);
          return (
            <button
              key={id}
              type="button"
              data-dock={id}
              data-open={open ? "" : undefined}
              aria-label={open ? `${name}, open` : name}
              onClick={() => computer.press(id)}
            >
              <span className="os-program">
                <ProgramArt id={id as Parameters<typeof ProgramArt>[0]["id"]} />
              </span>
              <span className="os-program-label">{name}</span>
            </button>
          );
        })}
        {wide && (
          <>
            <i />
            <button
              type="button"
              data-dock="trash"
              data-folder="trash"
              aria-label="Trash"
              onClick={() => computer.open("trash")}
              onContextMenu={(event) => {
                event.stopPropagation();
                computer.openMenu(event, trashMenu(computer));
              }}
            >
              <span className="os-program">
                <ProgramArt id="trash" />
              </span>
              <span className="os-program-label">Trash</span>
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Dock;
