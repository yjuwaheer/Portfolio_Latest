import React, { useState } from "react";
// Components
import ProgramArt from "./ProgramArt";
// Context
import { useScreen } from "../../contexts/LaptopContext";
// Lib
import { ProgramId, PROGRAMS } from "../../lib/laptop/programs";
import { programsFor } from "../../lib/laptop/search";

// Every program, over the desktop, with a box to find one.
const AllApps = () => {
  const { computer } = useScreen();
  const [typed, setTyped] = useState("");
  const found = programsFor(typed);
  const open = (id: ProgramId) => computer.start(id);

  return (
    <div
      className="os-all-apps"
      role="dialog"
      aria-label="All apps"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) computer.showAllApps(false);
      }}
    >
      <input
        className="os-all-apps-find"
        aria-label="Search apps"
        placeholder="Search apps"
        value={typed}
        spellCheck={false}
        autoFocus
        onChange={(event) => setTyped(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && found[0]) open(found[0]);
        }}
      />
      <div className="os-all-apps-grid">
        {found.map((id) => (
          <button key={id} type="button" onClick={() => open(id)}>
            <span className="os-program">
              <ProgramArt id={id as Exclude<ProgramId, "about">} />
            </span>
            <span>{PROGRAMS[id].name}</span>
          </button>
        ))}
        {!found.length && <p>No app is called that.</p>}
      </div>
    </div>
  );
};

export default AllApps;
