import React from "react";
// Components
import FileButton from "../FileButton";
import Icon from "../Icon";
// Context
import { useScreen } from "../../../contexts/LaptopContext";
// Lib
import { filesIn, isWithin, PLACES } from "../../../lib/laptop/files";
import {
  emptyTrash,
  fileMenu,
  newIn,
  USE_AS_WALLPAPER,
} from "../../../lib/laptop/menus";

const FilesProgram = () => {
  const { computer, state } = useScreen();
  const { fileTree, selected } = state;
  const folder = state.files.folder in fileTree ? state.files.folder : "home";
  const files = filesIn(fileTree, folder);
  const inTrash = isWithin(fileTree, "trash", folder);
  const above = fileTree[folder].in;
  const nameOf = (id: string) => (id === "home" ? "Home" : fileTree[id].name);
  const picked = selected && files.includes(selected) ? selected : undefined;

  return (
    <div className="os-two">
      <nav className="os-side" aria-label="Places">
        {PLACES.map((id) => (
          <button
            key={id}
            type="button"
            data-folder={id}
            aria-current={id === folder ? "page" : undefined}
            onClick={() => computer.put("files", { folder: id })}
          >
            {nameOf(id)}
          </button>
        ))}
      </nav>
      <div className="os-main">
        <div className="os-bar">
          <button
            type="button"
            className="os-square"
            aria-label="Up one folder"
            disabled={!above}
            onClick={() => computer.put("files", { folder: above })}
          >
            <Icon name="back" />
          </button>
          <b>{nameOf(folder)}</b>
          {inTrash ? (
            <button
              type="button"
              className="os-button os-end"
              disabled={!files.length}
              onClick={() => computer.emptyTrash()}
            >
              Empty Trash
            </button>
          ) : (
            <button
              type="button"
              className="os-button os-end"
              onClick={() => computer.newFolder(folder)}
            >
              New Folder
            </button>
          )}
        </div>
        <div
          className="os-files"
          data-folder={folder}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              computer.set({ selected: undefined });
            }
          }}
          onContextMenu={(event) =>
            computer.openMenu(
              event,
              inTrash ? emptyTrash(computer) : newIn(computer, folder)
            )
          }
        >
          {files.map((id) => (
            <FileButton key={id} id={id} />
          ))}
          {!files.length && (
            <p className="os-nothing">
              {inTrash ? "The Trash is empty." : "Nothing in here yet."}
            </p>
          )}
        </div>
        <div className="os-files-foot">
          <span>
            {files.length} {files.length === 1 ? "item" : "items"}
          </span>
          {picked && (
            <span className="os-files-acts">
              {fileMenu(computer, picked).map(
                (item) =>
                  item &&
                  item.name !== USE_AS_WALLPAPER && (
                    <button
                      key={item.name}
                      type="button"
                      className="os-link"
                      onClick={item.act}
                    >
                      {item.name}
                    </button>
                  )
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default FilesProgram;
