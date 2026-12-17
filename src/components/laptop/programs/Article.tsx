import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
// Components
import { NoAnswer } from "./BrowserProgram";
// Lib
import { WebPage } from "../../../lib/laptop/web";
import * as wikipedia from "../../../lib/laptop/wikipedia";

const LICENSE = "https://creativecommons.org/licenses/by-sa/4.0/";

interface Props {
  title: string;
  // How far down you were the last time.
  scrolled: number;
  onScroll: (top: number) => void;
  onVisit: (page: WebPage) => void;
}

type Found = wikipedia.Article | "loading" | "missing" | "no answer";

// An article from Wikipedia, in the type of this laptop.
const Article = ({ title, scrolled, onScroll, onVisit }: Props) => {
  const [article, setArticle] = useState<Found>("loading");
  const box = useRef<HTMLDivElement>(null);
  const start = useRef(scrolled);

  useEffect(() => {
    if (article !== "loading") return;
    let here = true;
    wikipedia.readArticle(title).then(
      (found) => here && setArticle(found || "missing"),
      () => here && setArticle("no answer")
    );
    return () => {
      here = false;
    };
  }, [title, article]);

  useLayoutEffect(() => {
    if (box.current) box.current.scrollTop = start.current;
  }, [article]);

  if (article === "no answer") {
    return <NoAnswer onRetry={() => setArticle("loading")} />;
  }
  if (article === "loading" || article === "missing") {
    return (
      <div className="os-page os-page-center">
        <p role="status">
          {article === "loading"
            ? `Opening “${title}”…`
            : `Wikipedia has no article called “${title}”.`}
        </p>
      </div>
    );
  }

  const follow = (event: React.MouseEvent) => {
    const link = (event.target as Element).closest<HTMLElement>(
      "a[data-article]"
    );
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    onVisit({ kind: "article", title: link.dataset.article || "" });
  };

  return (
    <div
      ref={box}
      className="os-page"
      tabIndex={0}
      onScroll={(event) => onScroll(event.currentTarget.scrollTop)}
    >
      <article className="os-article" onClick={follow}>
        <h1>{article.title}</h1>
        <p className="os-article-from">From Wikipedia, the free encyclopedia</p>
        {/* wikipedia.ts builds this from words, pictures and links only. */}
        <div dangerouslySetInnerHTML={{ __html: article.html }} />
        <p className="os-article-from">
          <a
            href={wikipedia.linkTo(article.title)}
            target="_blank"
            rel="noopener noreferrer"
          >
            The whole article
          </a>{" "}
          is on Wikipedia. Its text is free to use under{" "}
          <a href={LICENSE} target="_blank" rel="noopener noreferrer">
            CC BY-SA 4.0
          </a>
          .
        </p>
      </article>
    </div>
  );
};

export default Article;
