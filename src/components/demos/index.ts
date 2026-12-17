import React from "react";
// Components
import DesignApp, { DesignThumbnails } from "./DesignApp";
import RecipeApp, { RecipeThumbnails } from "./RecipeApp";
import TrackerApp from "./tracker/TrackerApp";
import TradingApp from "./trading/TradingApp";

// A copy of an app, for a project whose own app cannot open in a page.
interface Copy {
  App: React.ComponentType;
  // Its screenshots, to pick a screen from.
  Aside?: React.ComponentType;
  // How many of those there are.
  screenshots?: number;
  // A phone, which stands at the full height of the page.
  phone?: boolean;
}

// By project.
export const COPIES: Record<string, Copy | undefined> = {
  tracker: { App: TrackerApp },
  recipe: {
    App: RecipeApp,
    Aside: RecipeThumbnails,
    screenshots: 5,
    phone: true,
  },
  design: {
    App: DesignApp,
    Aside: DesignThumbnails,
    screenshots: 2,
    phone: true,
  },
  trading: { App: TradingApp },
};
