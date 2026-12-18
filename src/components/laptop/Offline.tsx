import React from "react";
// Components
import Icon from "./Icon";
// Context
import { useScreen } from "../../contexts/LaptopContext";

// What the Browser and Weather show with Wi‑Fi off.
const Offline = () => {
  const { computer } = useScreen();

  return (
    <div className="os-page os-page-center">
      <Icon name="wifiOff" size={44} />
      <h3>You’re offline</h3>
      <p>Wi‑Fi is off. Turn it on in Control Centre, at the top of the screen.</p>
      <button
        type="button"
        className="os-button"
        onClick={() => computer.control({ wifi: true })}
      >
        Turn Wi‑Fi on
      </button>
    </div>
  );
};

export default Offline;
