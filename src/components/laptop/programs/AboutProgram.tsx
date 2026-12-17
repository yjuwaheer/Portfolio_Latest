import React from "react";
// Components
import Scene from "../Scene";
// Lib
import { aboutLaptop } from "../../../lib/laptop/terminal";

const AboutProgram = () => (
  <div className="os-about">
    <span className="os-about-picture">
      <Scene sky="day" sun={-0.5} from="hill" />
    </span>
    <h3>Laptop</h3>
    <dl>
      {aboutLaptop().map(([name, value]) => (
        <React.Fragment key={name}>
          <dt>{name}</dt>
          <dd>{value}</dd>
        </React.Fragment>
      ))}
    </dl>
  </div>
);

export default AboutProgram;
