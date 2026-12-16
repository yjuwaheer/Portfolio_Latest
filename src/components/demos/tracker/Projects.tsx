import React, { FormEvent, KeyboardEvent } from "react";
// Components
import Field from "./Field";
import Glyph from "../Glyph";
// Data
import { MISSING, useTracker } from "./state";

// What the app allows.
const LONGEST_TAG = 10;
const MOST_TAGS = 5;

const Projects = ({ onSay }: { onSay: (message: string) => void }) => {
  const [{ projects, newProject }, change] = useTracker();
  const { name, about, tags, tag } = newProject;

  const edit = (parts: Partial<typeof newProject>) =>
    change((now) => ({ newProject: { ...now.newProject, ...parts } }));

  const addTag = (event: KeyboardEvent) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    const added = tag.trim();
    if (!added || added.length > LONGEST_TAG) return;
    if (tags.length >= MOST_TAGS || tags.includes(added)) return;
    edit({ tags: [...tags, added], tag: "" });
  };

  const create = (event: FormEvent) => {
    event.preventDefault();
    if (!name || !about) return onSay(MISSING);
    change((now) => ({
      projects: [...now.projects, { name, about, tags }],
      newProject: { name: "", about: "", tags: [], tag: "" },
    }));
  };

  return (
    <div className="flex flex-col p-5">
      <div className="mb-7 text-xl font-bold text-tracker-900">Projects</div>
      <div className="flex">
        <div className="mr-4 w-1/2 pr-4">
          {projects.map((project, index) => (
            <div key={index} className="mb-2 rounded-xl bg-white p-2 shadow-sm">
              <div className="mb-1 flex items-center">
                <span className="mr-1 font-bold">{project.name}</span>
                <Glyph name="dot" className="text-blue-600" />
              </div>
              <div className="mb-2 max-w-sm font-medium text-gray-500">
                {project.about}
              </div>
              <div className="flex justify-between">
                <div className="flex">
                  {project.tags.map((one) => (
                    <div
                      key={one}
                      className="mr-2 rounded-md bg-gray-200 px-1 font-semibold text-gray-500"
                    >
                      {one}
                    </div>
                  ))}
                </div>
                <div className="flex items-center font-bold text-gray-300">
                  <Glyph name="clip" />
                  <div className="ml-1">0</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <form
          className="h-[30rem] w-1/2 rounded-2xl bg-white px-4 py-3 shadow-sm"
          onSubmit={create}
        >
          <Field name="PROJECT NAME">
            <input
              type="text"
              className="tracker-field h-10 rounded-md bg-gray-100 p-2"
              value={name}
              onChange={(event) => edit({ name: event.target.value })}
            />
          </Field>
          <Field name="DESCRIPTION">
            <textarea
              className="tracker-field h-40 w-full resize-none rounded-md bg-gray-100 p-2"
              value={about}
              onChange={(event) => edit({ about: event.target.value })}
            />
          </Field>
          <Field name="TAGS">
            <span className="tracker-tags">
              {tags.map((one) => (
                <button
                  key={one}
                  type="button"
                  aria-label={`Remove ${one}`}
                  onClick={() =>
                    edit({ tags: tags.filter((other) => other !== one) })
                  }
                >
                  <span>{one}</span>
                  <i />
                </button>
              ))}
              <input
                type="text"
                placeholder="Type and press enter"
                value={tag}
                onChange={(event) => edit({ tag: event.target.value })}
                onKeyDown={addTag}
              />
            </span>
          </Field>
          <div className="flex justify-center">
            <button
              type="submit"
              className="rounded-md bg-gradient-to-r from-tracker-500 via-tracker-400 to-tracker-300 p-3 font-bold text-white shadow-lg hover:via-tracker-500 hover:to-tracker-400"
            >
              Create Project
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Projects;
