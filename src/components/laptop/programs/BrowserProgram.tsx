import React, { useEffect, useRef, useState } from "react";
// Components
import Article from "./Article";
import Icon from "../Icon";
import Offline from "../Offline";
// Context
import { useScreen } from "../../../contexts/LaptopContext";
// Lib
import {
  addressOf,
  BOOKMARKS,
  hostOf,
  pageFor,
  WebPage,
} from "../../../lib/laptop/web";
import { findArticle } from "../../../lib/laptop/wikipedia";

const SEARCH = "Search Wikipedia, or type an address";

const openOutside = (url: string) =>
  window.open(url, "_blank", "noopener,noreferrer");

const BrowserProgram = () => {
  const { computer, state } = useScreen();
  const { pages, at } = state.browser;
  const page = pages[at];
  // What you are typing. Otherwise it says where you are.
  const [typed, setTyped] = useState<string | undefined>();
  // How far down you were on each page you went through.
  const scrolled = useRef<Record<number, number>>({});

  const visit = (next: WebPage) => {
    scrolled.current[at + 1] = 0;
    computer.visit(next);
    if (next.kind === "outside") openOutside(next.url);
  };

  if (!state.controls.wifi) return <Offline />;

  return (
    <div className="os-column">
      <form
        className="os-bar os-browser-bar"
        onSubmit={(event) => {
          event.preventDefault();
          const next = typed && pageFor(typed);
          setTyped(undefined);
          if (next) visit(next);
        }}
      >
        <button
          type="button"
          className="os-square"
          aria-label="Back"
          disabled={!at}
          onClick={() => computer.step(-1)}
        >
          <Icon name="back" />
        </button>
        <button
          type="button"
          className="os-square"
          aria-label="Forward"
          disabled={at === pages.length - 1}
          onClick={() => computer.step(1)}
        >
          <Icon name="forward" />
        </button>
        <button
          type="button"
          className="os-square"
          aria-label="Start page"
          onClick={() => visit({ kind: "start" })}
        >
          <Icon name="home" />
        </button>
        <input
          className="os-address"
          data-first={page.kind === "start" ? "" : undefined}
          aria-label={SEARCH}
          placeholder={SEARCH}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          enterKeyHint="go"
          value={typed ?? addressOf(page)}
          onChange={(event) => setTyped(event.target.value)}
          onFocus={(event) => event.target.select()}
          onBlur={() => setTyped(undefined)}
        />
      </form>

      {page.kind === "start" && (
        <div className="os-page os-page-center">
          <h3>Where to?</h3>
          <div className="os-tiles">
            {BOOKMARKS.map(({ name, about, letter, color, page: next }) => (
              <button key={name} type="button" onClick={() => visit(next)}>
                <i style={{ background: color }}>{letter}</i>
                <b>{name}</b>
                <span>{about}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      {page.kind === "search" && <Search key={at} words={page.words} />}
      {page.kind === "article" && (
        <Article
          key={`${at} ${page.title}`}
          title={page.title}
          scrolled={scrolled.current[at] || 0}
          onScroll={(top) => {
            scrolled.current[at] = top;
          }}
          onVisit={visit}
        />
      )}
      {page.kind === "site" && <Website key={page.url} url={page.url} />}
      {page.kind === "outside" && (
        <div className="os-page os-page-center">
          <h3>{hostOf(page.url)} is in a new tab</h3>
          <p>Most websites can’t be shown inside another one.</p>
          <button
            type="button"
            className="os-button"
            onClick={() => openOutside(page.url)}
          >
            Open it again
          </button>
        </div>
      )}
    </div>
  );
};

// Looks words up, and then turns into the article that fits them best.
const Search = ({ words }: { words: string }) => {
  const { computer } = useScreen();
  const [problem, setProblem] = useState<"nothing" | "no answer">();

  useEffect(() => {
    if (problem) return;
    let here = true;
    findArticle(words).then(
      (title) => {
        if (!here) return;
        if (title) computer.turnInto({ kind: "article", title });
        else setProblem("nothing");
      },
      () => here && setProblem("no answer")
    );
    return () => {
      here = false;
    };
  }, [computer, words, problem]);

  if (problem === "nothing") {
    return (
      <div className="os-page os-page-center">
        <h3>Nothing found</h3>
        <p>Wikipedia has nothing about “{words}”. Try other words.</p>
      </div>
    );
  }
  if (problem) return <NoAnswer onRetry={() => setProblem(undefined)} />;
  return (
    <div className="os-page os-page-center">
      <p role="status">Looking up “{words}”…</p>
    </div>
  );
};

export const NoAnswer = ({ onRetry }: { onRetry: () => void }) => (
  <div className="os-page os-page-center">
    <h3>No answer</h3>
    <p>Check your internet connection, then try again.</p>
    <button type="button" className="os-button" onClick={onRetry}>
      Try again
    </button>
  </div>
);

// A website that lets itself be shown in here.
const Website = ({ url }: { url: string }) => {
  const { computer, small } = useScreen();
  const [loaded, setLoaded] = useState(false);
  const [online, setOnline] = useState(navigator.onLine);
  const inFront = computer.first()?.id === "browser";

  if (!online) {
    return <NoAnswer onRetry={() => setOnline(navigator.onLine)} />;
  }
  return (
    <div className="os-page os-website">
      {(!loaded || small) && (
        <p role={small ? undefined : "status"}>Opening {hostOf(url)}…</p>
      )}
      {/* Nothing has to load just to be looked at on the home page. */}
      {!small && (
        <iframe
          src={url}
          title={hostOf(url)}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
          onLoad={() => setLoaded(true)}
        />
      )}
      {/* It keeps every press to itself, also the one that should bring its window to the front. */}
      {!inFront && <span className="os-website-lid" />}
    </div>
  );
};

export default BrowserProgram;
