import React, { FormEvent } from "react";
// Components
import Field from "./Field";
import Glyph from "../Glyph";
// Data
import { GlyphName } from "../../../data/glyphs";
import { MISSING, useTracker } from "./state";

const NOTE =
  "mt-4 flex items-center justify-center rounded-lg bg-gray-50 py-3 text-lg font-semibold";

interface ButtonsProps {
  icon: GlyphName;
  name: string;
  submits?: boolean;
  onCancel: () => void;
}

const Buttons = ({ icon, name, submits, onCancel }: ButtonsProps) => (
  <div className="flex justify-end px-6 py-4">
    <button
      type={submits ? "submit" : "button"}
      className="mr-3 flex items-center rounded-md border-2 border-tracker-500 bg-tracker-500 px-3 py-1 text-white hover:shadow-xl"
    >
      <Glyph name={icon} />
      <span className="ml-1 font-medium">{name}</span>
    </button>
    <button
      type="button"
      className="flex items-center rounded-md border-2 border-tracker-300 bg-tracker-100 px-3 py-1 hover:border-tracker-400 hover:bg-tracker-200"
      onClick={onCancel}
    >
      <Glyph name="cancel" />
      <span className="ml-1 font-medium">Cancel</span>
    </button>
  </div>
);

interface Props {
  onSay: (message: string) => void;
  onClose: () => void;
}

const AddTask = ({ onSay, onClose }: Props) => {
  const [{ newTask }, change] = useTracker();
  const { name, about } = newTask;

  const edit = (parts: Partial<typeof newTask>) =>
    change((now) => ({ newTask: { ...now.newTask, ...parts } }));

  const add = (event: FormEvent) => {
    event.preventDefault();
    if (!name || !about) return onSay(MISSING);
    change(({ tasks }) => ({
      dialog: "",
      tasks: [...tasks, { id: tasks.length + 1, name, about, status: 0 }],
    }));
  };

  return (
    <form onSubmit={add}>
      <div className="px-6 py-2">
        <Field name="TASK NAME">
          <input
            type="text"
            className="tracker-field h-10 rounded-md bg-gray-100 p-2"
            value={name}
            onChange={(event) => edit({ name: event.target.value })}
          />
        </Field>
        <Field name="DESCRIPTION" className="mb-2">
          <textarea
            className="tracker-field h-20 w-full resize-none rounded-md bg-gray-100 p-2"
            value={about}
            onChange={(event) => edit({ about: event.target.value })}
          />
        </Field>
      </div>
      <Buttons icon="addBox" name="Add" submits onCancel={onClose} />
    </form>
  );
};

// The pages that its results open.
const PROJECTS = 2;
const TASKS = 1;

const Search = ({ onClose }: Pick<Props, "onClose">) => {
  const [{ search, tasks, projects }, change] = useTracker();
  const asked = search.trim().toLowerCase();
  const matching = (list: { name: string }[]) =>
    list.filter(({ name }) => asked && name.toLowerCase().includes(asked));
  const results = [
    ...matching(projects).map(({ name }) => ({
      name,
      kind: "Project",
      page: PROJECTS,
    })),
    ...matching(tasks).map(({ name }) => ({ name, kind: "Task", page: TASKS })),
  ];

  return (
    <div>
      <div className="px-6 py-2">
        <label className="flex h-12 w-full items-center rounded-md border bg-gray-50 pl-2 text-lg text-gray-400 shadow">
          <Glyph name="search" className="mr-2 text-xl" />
          <input
            type="text"
            placeholder="Search..."
            aria-label="Search"
            className="h-full w-full bg-gray-50 font-medium outline-none"
            value={search}
            onChange={(event) => change({ search: event.target.value })}
          />
        </label>
        <div className="mt-4 border-b" />
        {!asked && (
          <div className={`${NOTE} text-gray-300`}>Try searching something</div>
        )}
        {results.map(({ name, kind, page }, index) => (
          <button
            key={index}
            type="button"
            className="mt-4 flex w-full items-center rounded-lg border bg-gray-100 py-3 pl-4 text-lg font-semibold text-gray-700 hover:border-gray-400"
            onClick={() => change({ dialog: "", search: "", page })}
          >
            <span className="text-gray-300">{kind}:</span>
            <span className="ml-2">{name}</span>
          </button>
        ))}
        {asked && !results.length && (
          <div className={`${NOTE} text-gray-500`}>No results found</div>
        )}
      </div>
      <Buttons icon="search" name="Search" onCancel={onClose} />
    </div>
  );
};

// Lies over the window, to add a task or to search.
const Dialog = ({ onSay }: Pick<Props, "onSay">) => {
  const [{ dialog }, change] = useTracker();
  const close = () => change({ dialog: "" });

  return (
    <div className="absolute inset-0 z-[60] flex items-start justify-center bg-black/[0.48] pt-16">
      <div
        role="dialog"
        aria-label={dialog}
        className="w-[448px] rounded-md bg-white shadow-lg"
      >
        <div className="mx-6 mt-4 mb-3 flex items-center justify-between">
          <div className="text-2xl font-bold text-gray-700">{dialog}</div>
          <button
            type="button"
            aria-label="Close"
            className="h-8 w-8 rounded-lg p-1 text-2xl hover:bg-gray-200"
            onClick={close}
          >
            <Glyph name="close" />
          </button>
        </div>
        {dialog === "Search" ? (
          <Search onClose={close} />
        ) : (
          <AddTask onSay={onSay} onClose={close} />
        )}
      </div>
    </div>
  );
};

export default Dialog;
