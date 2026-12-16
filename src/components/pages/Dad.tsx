import React from "react";
// Components
import Window from "../site/Window";
// Context
import { useSite } from "../../contexts/SiteContext";

const Dad = () => (
  <div className="flex flex-1 flex-col justify-center">
    <p
      className="display leading-[0.99]"
      style={{ fontSize: useSite().layout.dad }}
    >
      Everything that I am today is because of my Dad. I am very grateful for
      his constant{" "}
      <span className="whitespace-nowrap">
        support
        <Window to="more" label="Keep reading" main />
      </span>
    </p>
  </div>
);

export default Dad;
