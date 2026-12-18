import React, { useEffect, useState } from "react";
// Components
import FileArt from "./FileArt";
import Icon from "./Icon";
import ProgramArt, { ArtId } from "./ProgramArt";
// Context
import { useScreen } from "../../contexts/LaptopContext";
// Lib
import { Result, searchFor } from "../../lib/laptop/search";

const ICONS = { sun: "sun", gear: "gear", calendar: "calendar", globe: "globe" } as const;

const ResultArt = ({ result }: { result: Result }) => {
  const { state } = useScreen();
  if (result.program) return <ProgramArt id={result.program as ArtId} />;
  const file = result.file && state.fileTree[result.file];
  if (file) return <FileArt file={file} />;
  return <Icon name={result.icon ? ICONS[result.icon] : "find"} size={22} />;
};

// Finds programs, files, settings, events and answers, as you type.
const Search = () => {
  const { computer, state } = useScreen();
  const typed = state.search || "";
  const results = searchFor(computer, typed);
  const [at, setAt] = useState(0);
  const chosen = Math.max(0, Math.min(at, results.length - 1));

  useEffect(() => setAt(0), [typed]);

  const run = (result: Result) => {
    computer.set({ search: undefined });
    result.go();
  };

  let group = "";
  return (
    <div
      className="os-search"
      role="dialog"
      aria-label="Search"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) computer.uncover();
      }}
    >
      <div className="os-search-box">
        <label>
          <Icon name="find" size={22} thickness={2.4} />
          <input
            aria-label="Search programs, files and more"
            placeholder="Search programs, files and more"
            value={typed}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls="os-results"
            aria-activedescendant={results.length ? `os-result-${chosen}` : undefined}
            onChange={(event) => computer.set({ search: event.target.value })}
            onKeyDown={(event) => {
              const by = ({ ArrowDown: 1, ArrowUp: -1 } as Record<string, number>)[
                event.key
              ];
              if (by && results.length) {
                event.preventDefault();
                setAt((chosen + by + results.length) % results.length);
              }
              if (event.key === "Enter" && results[chosen]) {
                event.preventDefault();
                run(results[chosen]);
              }
            }}
          />
        </label>
        {results.length > 0 && (
          <ul id="os-results" role="listbox" className="os-results" aria-label="Results">
            {results.map((result, index) => {
              const heading = result.group !== group;
              group = result.group;
              return (
                <React.Fragment key={index}>
                  {heading && (
                    <li role="presentation" className="os-results-group">
                      {result.group}
                    </li>
                  )}
                  <li
                    id={`os-result-${index}`}
                    role="option"
                    aria-selected={index === chosen}
                    onPointerMove={() => index !== chosen && setAt(index)}
                    onClick={() => run(result)}
                  >
                    <span className="os-result-art">
                      <ResultArt result={result} />
                    </span>
                    <span>
                      <b>{result.title}</b>
                      {result.more && <span>{result.more}</span>}
                    </span>
                  </li>
                </React.Fragment>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Search;
