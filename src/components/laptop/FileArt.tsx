import React from "react";
// Components
import Painting from "./Painting";
import PhotoArt from "./PhotoArt";
// Lib
import { LaptopFile } from "../../lib/laptop/files";

const LINE = "#8A8894";

// The picture of a file. A painting is its own.
const FileArt = ({ file }: { file: LaptopFile }) => {
  if (file.kind === "photo") {
    return (
      <span className="os-file-painting">
        <PhotoArt file={file} />
      </span>
    );
  }
  if (file.kind === "painting") {
    return (
      <span className="os-file-painting">
        <Painting strokes={file.strokes} fill />
      </span>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 56 48">
      {file.kind === "folder" ? (
        <>
          <path
            d="M4 10q0-4 4-4h12l5 5h23q4 0 4 4v25q0 4-4 4H8q-4 0-4-4z"
            fill="#2F6FE0"
          />
          <path d="M4 18h48v22q0 4-4 4H8q-4 0-4-4z" fill="#6FA8FF" />
        </>
      ) : (
        <g stroke={LINE} strokeWidth={1.5}>
          <path d="M14 3h20l10 10v32H14z" fill="#FFFFFF" />
          <path d="M34 3v10h10" fill="#E4E3EC" />
          <path
            d="M20 21h18M20 27h18M20 33h11"
            strokeWidth={2.4}
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
};

export default FileArt;
