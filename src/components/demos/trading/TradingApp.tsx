import React, { MouseEvent } from "react";
// Components
import AppFrame from "../AppFrame";
import Dashboard from "./Dashboard";
import Glyph from "../Glyph";
import Info from "./Info";
import Portfolio from "./Portfolio";
// Context
import { useSite } from "../../../contexts/SiteContext";
// Data
import { NEW_ACCOUNT } from "./account";
import { useTrading } from "./state";
// Lib
import useAppFonts from "../../../lib/useAppFonts";
// Styles
import "./trading.css";

const NAME = "Trading App";
// The width of the window it was made in.
const WIDTH = 1536;

const PAGES = { dashboard: Dashboard, info: Info, portfolio: Portfolio };

const DIALOGS = {
  invalid: {
    title: "Invalid Share",
    text: "The input you entered is invalid.",
  },
  fund: {
    title: "Insufficient Fund",
    text: "You do not have enough virtual currency in your balance to perform this transaction.",
  },
  share: {
    title: "Insufficient Share",
    text: "You are trying to sell more shares than you currently have.",
  },
  reset: {
    title: "Account Reset",
    text: "You are about to reset your entire account back to its initial state. Click on Yes to proceed.",
  },
};

const Dialog = () => {
  const { state, change } = useTrading();
  if (!state.dialog) return null;
  const { title, text } = DIALOGS[state.dialog];
  const close = () => change({ dialog: "" });

  return (
    <div className="trading-veil">
      <div role="alertdialog" aria-label={title} className="trading-dialog">
        <b>{title}</b>
        <p>{text}</p>
        {state.dialog === "reset" ? (
          <>
            <p className="text-[#BD3134]">
              Once you reset your account, we cannot recover it.
            </p>
            <div>
              <button
                type="button"
                onClick={() => change({ dialog: "", account: NEW_ACCOUNT })}
              >
                Yes
              </button>
              <button type="button" onClick={close}>
                Cancel
              </button>
            </div>
          </>
        ) : (
          <div>
            <button type="button" onClick={close}>
              Ok
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// A copy of the Trading App, made from its code. Home, Learn and Logout lead nowhere.
const TradingApp = () => {
  const { layout } = useSite();
  const { state, change, open } = useTrading();
  useAppFonts();
  const Page = PAGES[state.page];
  const { wide } = layout;
  const scale = wide ? Math.min(0.62, layout.frame(NAME).width / WIDTH) : 0.5;

  // Pressing anywhere else closes the results of the search.
  const closeSearch = ({ target }: MouseEvent) => {
    if (state.searching && !(target as Element).closest(".trading-search"))
      change({ searching: false });
  };

  return (
    <AppFrame
      className="trading"
      scale={scale}
      width={wide ? undefined : WIDTH}
    >
      <div className="h-full" data-own-scroll="down" onClick={closeSearch}>
        <div className="trading-nav">
          <div>
            <span className="trading-logo">
              Trade<span className="blue">R</span>
            </span>
            <button type="button">Home</button>
            <button type="button" onClick={() => open("dashboard")}>
              Trade
            </button>
            <button type="button">Learn</button>
          </div>
          <div>
            <button type="button" className="trading-logout">
              <Glyph name="signOut" /> Logout
            </button>
          </div>
        </div>
        <Page />
      </div>
      <Dialog />
    </AppFrame>
  );
};

export default TradingApp;
