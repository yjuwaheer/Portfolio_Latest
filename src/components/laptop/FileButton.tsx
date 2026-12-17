import React, { useRef } from "react";
// Components
import FileArt from "./FileArt";
// Context
import { useScreen } from "../../contexts/LaptopContext";
// Lib
import { isPlace } from "../../lib/laptop/files";
import { fileMenu } from "../../lib/laptop/menus";
import { clamp, px } from "../../lib/laptop/numbers";
import { DOCK_HEIGHT, MENU_BAR } from "../../lib/laptop/programs";

// The room for a file on the desktop.
const ACROSS = 100;
const DOWN = 92;
// How far it goes before you are moving it.
const UNDECIDED = 6;

interface Grip {
  x: number;
  y: number;
  moving: boolean;
  // The folder under it, which would take it.
  over?: HTMLElement;
}

interface Props {
  id: string;
  // Its place among the files on the desktop. Without one, it is in a folder.
  onDesktop?: number;
}

/**
 * A file or a folder. Pressing it twice opens it, as on any computer. With a
 * finger, once is enough.
 */
const FileButton = ({ id, onDesktop }: Props) => {
  const { computer, state, width, height } = useScreen();
  const grip = useRef<Grip | undefined>();
  const file = state.fileTree[id];
  if (!file) return null;
  const own = !isPlace(id);

  // New ones line up from the right, one column after the other.
  const spot = () => {
    if (onDesktop === undefined) return undefined;
    const room = height - MENU_BAR - DOCK_HEIGHT - 10;
    const rows = Math.max(1, Math.floor(room / DOWN));
    const column = Math.floor(onDesktop / rows);
    const { x = width - 106 - column * ACROSS } = file;
    const { y = MENU_BAR + 10 + (onDesktop % rows) * DOWN } = file;
    return {
      x: clamp(x, 4, width - 102),
      y: clamp(y, MENU_BAR + 4, height - 96),
    };
  };
  const place = spot();
  const style = place && { left: px(place.x), top: px(place.y) };

  const folderUnder = (event: React.PointerEvent) => {
    const folder = document
      .elementsFromPoint(event.clientX, event.clientY)
      .map((element) => element.closest<HTMLElement>("[data-folder]"))
      .find((element) => element && element.dataset.folder !== id);
    return folder && computer.screen?.contains(folder) ? folder : undefined;
  };

  const lift = (event: React.PointerEvent) => {
    if (event.button || event.pointerType === "touch") return;
    computer.set({ selected: id });
    if (!own) return;
    grip.current = { x: event.clientX, y: event.clientY, moving: false };
  };

  const carry = (event: React.PointerEvent<HTMLElement>) => {
    const held = grip.current;
    if (!held) return;
    const element = event.currentTarget;
    const x = event.clientX - held.x;
    const y = event.clientY - held.y;
    if (!held.moving) {
      if (Math.hypot(x, y) < UNDECIDED) return;
      held.moving = true;
      element.setPointerCapture(event.pointerId);
      element.dataset.lifted = "";
    }
    const { scale } = computer;
    element.style.transform = `translate(${x / scale}px, ${y / scale}px)`;

    const over = folderUnder(event);
    if (over === held.over) return;
    held.over?.removeAttribute("data-taking");
    over?.setAttribute("data-taking", "");
    held.over = over;
  };

  const letGo = (event: React.PointerEvent<HTMLElement>) => {
    const held = grip.current;
    grip.current = undefined;
    if (!held?.moving) return;
    const element = event.currentTarget;
    element.style.transform = "";
    delete element.dataset.lifted;
    held.over?.removeAttribute("data-taking");
    if (event.type === "pointercancel") return;

    const folder = held.over?.dataset.folder;
    if (folder && folder !== file.in) {
      computer.move(id, folder);
    } else if (place) {
      const { scale } = computer;
      computer.change(id, {
        x: Math.round(place.x + (event.clientX - held.x) / scale),
        y: Math.round(place.y + (event.clientY - held.y) / scale),
      });
    } else if (!folder && isDesktop(event)) {
      // Out of its folder, onto the desktop.
      const { x, y } = computer.spotOf(event.clientX, event.clientY);
      computer.move(id, "desktop");
      computer.change(id, { x: Math.round(x - 44), y: Math.round(y - 30) });
    }
  };

  const isDesktop = (event: React.PointerEvent) =>
    !!document
      .elementFromPoint(event.clientX, event.clientY)
      ?.matches(".os-desktop");

  if (state.naming === id) {
    return (
      <div className="os-file" style={style}>
        <span className="os-file-art">
          <FileArt file={file} />
        </span>
        <NameField id={id} name={file.name} />
      </div>
    );
  }

  return (
    <button
      type="button"
      className="os-file"
      data-file={file.name}
      data-folder={file.kind === "folder" ? id : undefined}
      aria-pressed={state.selected === id}
      style={style}
      onPointerDown={lift}
      onPointerMove={carry}
      onPointerUp={letGo}
      onPointerCancel={letGo}
      onClick={(event) => {
        // The keyboard counts as zero presses.
        if (!event.detail || computer.byTouch) computer.open(id);
      }}
      onDoubleClick={() => !computer.byTouch && computer.open(id)}
      onContextMenu={(event) => {
        event.stopPropagation();
        computer.set({ selected: id });
        computer.openMenu(event, fileMenu(computer, id));
      }}
      onKeyDown={(event) => {
        if (!own) return;
        if (event.key === "F2") {
          event.preventDefault();
          computer.set({ naming: id });
        } else if (event.key === "Delete" || event.key === "Backspace") {
          event.preventDefault();
          computer.move(id, "trash");
        }
      }}
    >
      <span className="os-file-art">
        <FileArt file={file} />
      </span>
      <span className="os-file-name">{file.name}</span>
    </button>
  );
};

// Where you type another name. Only the part before its ending is selected.
const NameField = ({ id, name }: { id: string; name: string }) => {
  const { computer } = useScreen();
  const ready = useRef(false);

  return (
    <input
      className="os-file-naming"
      aria-label="Name"
      defaultValue={name}
      ref={(input) => {
        if (!input || ready.current) return;
        ready.current = true;
        input.focus({ preventScroll: true });
        input.setSelectionRange(0, name.replace(/\.[a-z]+$/i, "").length);
      }}
      onBlur={(event) => {
        if (computer.state.naming === id)
          computer.rename(id, event.target.value);
      }}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.key === "Enter") {
          computer.rename(id, event.currentTarget.value);
        }
        if (event.key === "Escape") computer.set({ naming: undefined });
      }}
    />
  );
};

export default FileButton;
