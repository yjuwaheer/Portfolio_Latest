import React, { useEffect, useRef, useState } from "react";
// Context
import { useScreen } from "../../../contexts/LaptopContext";
// Lib
import { Line } from "../../../lib/laptop/Computer";
import { pathTo } from "../../../lib/laptop/files";
import { clamp } from "../../../lib/laptop/numbers";
import { complete, run } from "../../../lib/laptop/terminal";

const isSelecting = () => !!window.getSelection()?.toString();

const TerminalLine = ({ text, kind, at, names }: Line) => {
  if (kind === "typed") {
    return (
      <p>
        <b>{at} % </b>
        {text}
      </p>
    );
  }
  if (names) {
    return (
      <p>
        {names.map(({ name, folder }) => (
          <span key={name} data-folder-name={folder ? "" : undefined}>
            {name}
          </span>
        ))}
      </p>
    );
  }
  return <p data-kind={kind}>{text || " "}</p>;
};

const TerminalProgram = () => {
  const { computer, state } = useScreen();
  const { lines, folder, typed } = state.terminal;
  const path = pathTo(
    state.fileTree,
    folder in state.fileTree ? folder : "home"
  );
  const [text, setText] = useState("");
  // How many lines back you went with the up arrow.
  const back = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [lines]);

  const press = (event: React.KeyboardEvent) => {
    const { key, ctrlKey } = event;
    if (key === "Enter") {
      back.current = 0;
      setText("");
      run(computer, text);
    } else if (key === "ArrowUp" || key === "ArrowDown") {
      event.preventDefault();
      const step = key === "ArrowUp" ? 1 : -1;
      back.current = clamp(back.current + step, 0, typed.length);
      setText(back.current ? typed[typed.length - back.current] : "");
    } else if (key === "Tab" && text && !event.shiftKey) {
      event.preventDefault();
      setText(complete(computer, text));
    } else if (key === "l" && ctrlKey) {
      event.preventDefault();
      computer.put("terminal", { lines: [] });
    } else if (key === "c" && ctrlKey && !isSelecting()) {
      const stopped: Line = { text: `${text}^C`, kind: "typed", at: path };
      computer.put("terminal", { lines: [...lines, stopped] });
      setText("");
    }
  };

  return (
    <div
      ref={box}
      className="os-terminal"
      onClick={() => {
        if (!isSelecting()) input.current?.focus({ preventScroll: true });
      }}
    >
      {lines.map((line, index) => (
        <TerminalLine key={index} {...line} />
      ))}
      <label>
        <b>{path} % </b>
        <input
          ref={input}
          data-first=""
          aria-label="Type a command"
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={press}
        />
      </label>
    </div>
  );
};

export default TerminalProgram;
