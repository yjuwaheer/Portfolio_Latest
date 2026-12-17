import React, { useContext } from "react";
import { Layout } from "../lib/layout";

// What the pages can ask of the site around them.
export interface ISiteContext {
  layout: Layout;
  // The line under the list of projects.
  hint: string;
  setHint: (hint: string) => void;
  // Zoom through a window on this page.
  enter: (id: string) => void;
  // Go to a page from anywhere, coming back out first if that is the way.
  goTo: (id: string) => void;
  // Hold a window open to look inside, and let it close again.
  peek: (id: string) => void;
  unpeek: () => void;
  // Close it at once.
  shut: () => void;
}

export const SiteContext = React.createContext({} as ISiteContext);

export const useSite = () => useContext(SiteContext);
