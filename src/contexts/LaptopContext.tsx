import React, { useContext, useSyncExternalStore } from "react";
import Computer, { ComputerState } from "../lib/laptop/Computer";
import { Stand } from "../lib/laptop/stand";

// The laptop, for the page it stands on.
interface ILaptopContext {
  computer: Computer;
  stand: Stand;
  // Somebody is using it, so the one on the page is not there.
  away: boolean;
  // Come closer, to use it.
  open: () => void;
}

export const LaptopContext = React.createContext({} as ILaptopContext);

export const useLaptop = () => useContext(LaptopContext);

// One of the laptop's screens, for the programs on it.
interface IScreenContext {
  computer: Computer;
  // Whether there is room for windows beside each other.
  wide: boolean;
  width: number;
  height: number;
  // It is only there to look at, on the home page.
  small: boolean;
}

export const ScreenContext = React.createContext({} as IScreenContext);

// The screen, and everything on the laptop as it is now.
export const useScreen = (): IScreenContext & { state: ComputerState } => {
  const screen = useContext(ScreenContext);
  const { subscribe, getState } = screen.computer;
  return { ...screen, state: useSyncExternalStore(subscribe, getState) };
};
