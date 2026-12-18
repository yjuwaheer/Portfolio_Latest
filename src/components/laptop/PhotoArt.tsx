import React from "react";
// Components
import Painting from "./Painting";
import Scene from "./Scene";
// Lib
import { LaptopFile, Look } from "../../lib/laptop/files";

// The looks of the Camera: the same in the viewfinder and in the photo.
export const LOOKS: [Look, string, string][] = [
  ["natural", "Natural", "none"],
  ["mono", "Mono", "grayscale(1) contrast(1.15)"],
  ["warm", "Warm", "sepia(.35) saturate(1.4) brightness(1.03)"],
  ["cool", "Cool", "saturate(.85) hue-rotate(14deg) brightness(1.05)"],
  ["poster", "Poster", "contrast(1.7) saturate(1.9)"],
];

export const filterOf = (look: Look) =>
  (LOOKS.find(([key]) => key === look) || LOOKS[0])[2];

// A photo: what the camera saw, or the picture of St. John's it stood in for.
const PhotoArt = ({ file }: { file: LaptopFile }) => {
  const shot = file.shot;
  if (shot?.src) {
    return <span className="os-photo" style={{ backgroundImage: `url(${shot.src})` }} />;
  }
  return (
    <span className="os-photo" style={{ filter: filterOf(shot?.look || "natural") }}>
      <Scene sky={shot?.sky || "day"} from={shot?.from || "hill"} sun={shot?.sun || 0} />
    </span>
  );
};

// A photo or a painting, as Photos shows them.
export const PictureArt = ({ file, whole }: { file: LaptopFile; whole?: boolean }) =>
  file.kind === "photo" ? (
    <PhotoArt file={file} />
  ) : (
    <Painting strokes={file.strokes} fill={!whole} />
  );

export default PhotoArt;
