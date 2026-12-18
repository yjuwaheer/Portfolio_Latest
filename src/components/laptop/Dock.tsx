import React from "react";
// Components
import ProgramArt, { ArtId } from "./ProgramArt";
// Context
import { useScreen } from "../../contexts/LaptopContext";
// Lib
import { trashMenu } from "../../lib/laptop/menus";
import { ALL, DockId, ProgramId, PROGRAMS } from "../../lib/laptop/programs";

// The programs, at the bottom of the screen. On a phone they are the desktop.
const Dock = () => {
  const { computer, state, wide } = useScreen();
  const { dock, windows, allApps } = state;
  // The dock keeps its own; any other that is open comes after a line.
  const others = windows
    .map(({ id }) => id)
    .filter((id) => !dock.includes(id) && id !== "about");
  const shown: (DockId | "line")[] = wide
    ? [...dock, ...(others.length ? ["line" as const, ...others] : [])]
    : ALL;

  const program = (id: ProgramId) => {
    const { name } = PROGRAMS[id];
    const open = windows.some((window) => window.id === id);
    const kept = dock.includes(id);
    return (
      <button
        key={id}
        type="button"
        data-dock={id}
        data-open={open ? "" : undefined}
        aria-label={open ? `${name}, open` : name}
        onClick={() => computer.press(id)}
        onContextMenu={
          wide
            ? (event) => {
                event.stopPropagation();
                computer.openMenu(event, [
                  { name: open ? "Show" : "Open", act: () => computer.start(id) },
                  null,
                  {
                    name: kept ? "Remove from Dock" : "Keep in Dock",
                    act: () => computer.keep(id, !kept),
                  },
                  ...(open ? [{ name: "Close", act: () => computer.close(id) }] : []),
                ]);
              }
            : undefined
        }
      >
        <span className="os-program">
          <ProgramArt id={id as ArtId} />
        </span>
        <span className="os-program-label">{name}</span>
      </button>
    );
  };

  return (
    <nav className="os-dock" aria-label="Programs">
      <div>
        {shown.map((id) => {
          if (id === "line") return <i key="line" />;
          if (id !== "apps") return program(id);
          return (
            <button
              key={id}
              type="button"
              data-dock={id}
              aria-label="All apps"
              aria-expanded={allApps}
              onClick={() => computer.showAllApps(!allApps)}
            >
              <span className="os-program">
                <ProgramArt id="apps" />
              </span>
              <span className="os-program-label">All apps</span>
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
