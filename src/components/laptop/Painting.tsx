import React from "react";
// Lib
import { Point, Stroke } from "../../lib/laptop/files";

const WHITE = "#FFFFFF";

// A smooth line through the points. A single one is a dot.
const lineThrough = (points: Point[]): string => {
  if (points.length < 3) {
    const line = points.map((point) => point.join(" ")).join("L");
    return `M${line}${points.length === 1 ? "l.1 0" : ""}`;
  }
  const curves = points.slice(1, -1).map(([x, y], index) => {
    const [nextX, nextY] = points[index + 2];
    const halfway = [(x + nextX) / 2, (y + nextY) / 2].map(Math.round);
    return `Q${x} ${y} ${halfway.join(" ")}`;
  });
  const last = points[points.length - 1];
  return `M${points[0].join(" ")}${curves.join("")}L${last.join(" ")}`;
};

interface ShapeProps {
  stroke: Stroke;
  color: string;
}

const Shape = ({ stroke, color }: ShapeProps) => {
  const { kind, width, points } = stroke;
  const look = width
    ? {
        fill: "none",
        stroke: color,
        strokeWidth: width,
        strokeLinecap: "round" as const,
        strokeLinejoin: "round" as const,
      }
    : { fill: color };
  if (kind === "brush") return <path d={lineThrough(points)} {...look} />;

  const from = points[0];
  const to = points[points.length - 1];
  if (kind === "line") return <path d={lineThrough([from, to])} {...look} />;

  const x = Math.min(from[0], to[0]);
  const y = Math.min(from[1], to[1]);
  const across = Math.abs(from[0] - to[0]);
  const down = Math.abs(from[1] - to[1]);
  return kind === "box" ? (
    <rect x={x} y={y} width={across} height={down} {...look} />
  ) : (
    <ellipse
      cx={x + across / 2}
      cy={y + down / 2}
      rx={across / 2}
      ry={down / 2}
      {...look}
    />
  );
};

interface Props {
  strokes?: Stroke[];
  // Fills its place, even if that cuts off its edges.
  fill?: boolean;
}

const NOTHING: Stroke[] = [];

// A painting is kept as the lines you drew, so it is sharp at any size.
const Painting = React.memo(({ strokes = NOTHING, fill }: Props) => {
  const cleared = strokes.map(({ kind }) => kind).lastIndexOf("clear");
  const visible = strokes.slice(cleared + 1);
  const papers = visible.filter(({ kind }) => kind === "paper");
  const paper = papers[papers.length - 1]?.color || WHITE;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1000 640"
      preserveAspectRatio={`xMidYMid ${fill ? "slice" : "meet"}`}
      className="os-picture"
    >
      <rect width={1000} height={640} fill={paper} />
      {visible.map(
        (stroke, index) =>
          stroke.kind !== "paper" && (
            <Shape
              key={index}
              stroke={stroke}
              color={stroke.color === "paper" ? paper : stroke.color}
            />
          )
      )}
    </svg>
  );
});

export default Painting;
