import React from "react";
// Components
import Glyph from "../Glyph";

interface Props {
  name: string;
  className?: string;
  children: React.ReactNode;
}

// A name with a question mark, above the field it belongs to.
const Field = ({ name, className = "mb-4", children }: Props) => (
  <label className={`flex flex-col ${className}`}>
    <span className="mb-2 flex items-center text-sm font-bold text-gray-500">
      {name} <Glyph name="help" className="ml-2 text-base text-gray-400" />
    </span>
    {children}
  </label>
);

export default Field;
