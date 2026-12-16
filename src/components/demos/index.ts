import React from "react";
// Components
import DesignApp, { DesignThumbnails } from "./DesignApp";
import RecipeApp, { RecipeThumbnails } from "./RecipeApp";
import TrackerApp from "./tracker/TrackerApp";
import TradingApp from "./trading/TradingApp";

// A copy of an app, for a project whose own app cannot open in a page.
interface Copy {
  App: React.ComponentType;
  // Under the words, on a wide screen.
  Aside?: React.ComponentType;
  // A phone, which stands at the full height of the page.
  phone?: boolean;
  // The Aside goes between the words and the phone, where there is room.
  between?: boolean;
}

// By project.
export const COPIES: Record<string, Copy | undefined> = {
  tracker: { App: TrackerApp },
  recipe: { App: RecipeApp, Aside: RecipeThumbnails, phone: true },
  design: {
    App: DesignApp,
    Aside: DesignThumbnails,
    phone: true,
    between: true,
  },
  trading: { App: TradingApp },
};
