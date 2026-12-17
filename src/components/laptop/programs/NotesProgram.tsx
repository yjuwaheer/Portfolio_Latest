import React from "react";
// Components
import Icon from "../Icon";
// Context
import { useScreen } from "../../../contexts/LaptopContext";
// Lib
import { notesOf } from "../../../lib/laptop/files";

const NotesProgram = () => {
  const { computer, state } = useScreen();
  const { fileTree } = state;
  const id = state.notes.open;
  const note = id ? fileTree[id] : undefined;

  return (
    <div className="os-two">
      <nav className="os-side" aria-label="Notes">
        {notesOf(fileTree).map((other) => (
          <button
            key={other}
            type="button"
            aria-current={other === id ? "page" : undefined}
            onClick={() => computer.put("notes", { open: other })}
          >
            {fileTree[other].name.replace(/\.txt$/, "")}
          </button>
        ))}
        <button
          type="button"
          className="os-side-new"
          onClick={() => computer.newNote()}
        >
          <Icon name="plus" size={16} thickness={2.6} />
          New note
        </button>
      </nav>
      {id && note ? (
        <div className="os-main">
          <input
            // Another name, also when it changes elsewhere.
            key={`${id} ${note.name}`}
            className="os-note-name"
            aria-label="Name of this note"
            defaultValue={note.name}
            onBlur={(event) => {
              computer.rename(id, event.target.value);
              event.target.value = computer.file(id)?.name || "";
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
            }}
          />
          <textarea
            className="os-note-text"
            data-first=""
            aria-label={note.name}
            spellCheck={false}
            value={note.text}
            onChange={(event) =>
              computer.change(id, { text: event.target.value })
            }
          />
        </div>
      ) : (
        <p className="os-nothing">Pick a note, or start a new one.</p>
      )}
    </div>
  );
};

export default NotesProgram;
