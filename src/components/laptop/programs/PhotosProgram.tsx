import React, { useEffect } from "react";
// Components
import Icon from "../Icon";
import { PictureArt } from "../PhotoArt";
// Context
import { useScreen } from "../../../contexts/LaptopContext";
// Lib
import { isWithin } from "../../../lib/laptop/files";

const PhotosProgram = () => {
  const { computer, state } = useScreen();
  const { fileTree, photos } = state;
  const all = Object.keys(fileTree)
    .filter(
      (id) =>
        (fileTree[id].kind === "photo" || fileTree[id].kind === "painting") &&
        !isWithin(fileTree, "trash", id)
    )
    .sort(
      (a, b) =>
        (fileTree[b].shot?.at || 0) - (fileTree[a].shot?.at || 0) ||
        fileTree[a].name.localeCompare(fileTree[b].name, "en", { numeric: true })
    );
  const at = photos.open ? all.indexOf(photos.open) : -1;
  const file = at >= 0 ? fileTree[all[at]] : undefined;
  const step = (by: number) =>
    computer.put("photos", { open: all[(at + by + all.length) % all.length] });

  // The slideshow moves on every three seconds.
  useEffect(() => {
    if (!photos.showing || all.length < 2) return undefined;
    const timer = window.setTimeout(() => step(1), 3000);
    return () => window.clearTimeout(timer);
  });

  if (!file || !photos.open) {
    return (
      <div className="os-photos os-column">
        <div className="os-bar">
          <b>{all.length === 1 ? "1 picture" : `${all.length} pictures`}</b>
          <button
            type="button"
            className="os-button os-end"
            disabled={!all.length}
            onClick={() => computer.put("photos", { open: all[0], showing: true })}
          >
            <Icon name="play" size={14} />
            Slideshow
          </button>
        </div>
        {all.length ? (
          <div className="os-photo-grid">
            {all.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => computer.put("photos", { open: id, showing: false })}
              >
                <span className="os-photo-box">
                  <PictureArt file={fileTree[id]} />
                </span>
                <span>{fileTree[id].name}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="os-nothing">
            Photos from Camera and paintings from Paint show up here.
          </p>
        )}
      </div>
    );
  }

  const open = photos.open;
  return (
    <div
      className="os-photos os-column"
      data-showing={photos.showing ? "" : undefined}
      tabIndex={0}
      data-first=""
      onKeyDown={(event) => {
        const by = ({ ArrowLeft: -1, ArrowRight: 1 } as Record<string, number>)[
          event.key
        ];
        if (!by) return;
        event.preventDefault();
        step(by);
      }}
    >
      <div className="os-bar">
        <button
          type="button"
          className="os-button"
          onClick={() => computer.put("photos", { open: undefined, showing: false })}
        >
          <Icon name="back" size={16} />
          All
        </button>
        <b>{file.name}</b>
        <span className="os-set os-end">
          <button
            type="button"
            className="os-button"
            aria-pressed={photos.showing}
            onClick={() => computer.put("photos", { showing: !photos.showing })}
          >
            <Icon name={photos.showing ? "stop" : "play"} size={14} />
            Slideshow
          </button>
          <button
            type="button"
            className="os-button"
            onClick={() => {
              computer.set({ wallpaper: open });
              computer.say(`“${file.name}” is the wallpaper now.`);
            }}
          >
            Use as Wallpaper
          </button>
          <button
            type="button"
            className="os-square"
            aria-label={`Move ${file.name} to the Trash`}
            onClick={() => {
              const next = all[at + 1] || all[at - 1];
              computer.move(open, "trash");
              computer.put("photos", { open: next, showing: false });
            }}
          >
            <Icon name="bin" />
          </button>
        </span>
      </div>
      <div className="os-stage">
        {all.length > 1 && (
          <button
            type="button"
            className="os-square"
            aria-label="Previous picture"
            onClick={() => step(-1)}
          >
            <Icon name="back" />
          </button>
        )}
        <div className="os-big-picture" key={open}>
          <PictureArt file={file} whole />
        </div>
        {all.length > 1 && (
          <button
            type="button"
            className="os-square"
            aria-label="Next picture"
            onClick={() => step(1)}
          >
            <Icon name="forward" />
          </button>
        )}
      </div>
    </div>
  );
};

export default PhotosProgram;
