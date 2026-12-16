import React from "react";
// Components
import Dot from "./Dot";
import Glyph from "../Glyph";
// Data
import { STATUSES, Task, useTracker } from "./state";

const LEFT =
  "M1 8a7 7 0 1 0 14 0A7 7 0 0 0 1 8zm15 0A8 8 0 1 1 0 8a8 8 0 0 1 16 0zm-4.5-.5a.5.5 0 0 1 0 1H5.707l2.147 2.146a.5.5 0 0 1-.708.708l-3-3a.5.5 0 0 1 0-.708l3-3a.5.5 0 1 1 .708.708L5.707 7.5H11.5z";
const RIGHT =
  "M1 8a7 7 0 1 0 14 0A7 7 0 0 0 1 8zm15 0A8 8 0 1 1 0 8a8 8 0 0 1 16 0zM4.5 7.5a.5.5 0 0 0 0 1h5.793l-2.147 2.146a.5.5 0 0 0 .708.708l3-3a.5.5 0 0 0 0-.708l-3-3a.5.5 0 1 0-.708.708L10.293 7.5H4.5z";

const MOVES = ["Todo", "Progress", "Done"];

const TaskCard = ({ task }: { task: Task }) => {
  const [{ menu }, change] = useTracker();
  const { id, name, about, status } = task;
  const open = menu === id;

  const moveTo = (next: number) =>
    change(({ tasks }) => ({
      menu: 0,
      tasks: tasks.map((one) =>
        one.id === id ? { ...one, status: next } : one
      ),
    }));

  return (
    <div className="mb-3 rounded-xl border-l-4 bg-white p-2 shadow-sm">
      <div className="mb-1 flex w-full items-center justify-between font-semibold">
        <div>{name}</div>
        <div className="relative">
          <button
            type="button"
            aria-expanded={open}
            aria-label={`Move ${name}`}
            className="block rounded-md border border-gray-200 px-2 py-1 hover:bg-gray-100"
            onClick={() => change({ menu: open ? 0 : id })}
          >
            <Glyph name="more" />
          </button>
          {open && (
            <div className="absolute -right-1 z-50 mt-1 flex flex-col items-start rounded-md border border-gray-300 bg-white p-1 font-medium shadow-md">
              {MOVES.map(
                (move, next) =>
                  next !== status && (
                    <button
                      key={move}
                      type="button"
                      className="flex w-full items-center rounded-sm px-1 hover:bg-gray-100"
                      onClick={() => moveTo(next)}
                    >
                      {move}
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        fill="currentColor"
                        className="glyph ml-1"
                      >
                        <path d={next < status ? LEFT : RIGHT} />
                      </svg>
                    </button>
                  )
              )}
            </div>
          )}
        </div>
      </div>
      <div className="mb-2 font-medium text-gray-500">{about}</div>
    </div>
  );
};

const Tasks = () => {
  const [{ tasks }, change] = useTracker();

  return (
    <div className="flex flex-col p-5">
      <div className="mb-7 text-xl font-bold text-tracker-900">Tasks</div>
      <div className="flex">
        {STATUSES.map(({ name, dot }, status) => {
          const list = tasks.filter((task) => task.status === status);

          return (
            <div key={name} className={`w-2/6 ${status === 1 ? "mx-8" : ""}`}>
              <div className="mb-3 flex items-center border-b">
                <Dot className={dot} />
                <span className="font-semibold">{name}</span>
              </div>
              {status === 0 && (
                <button
                  type="button"
                  aria-label="Add a task"
                  className="mb-4 flex h-10 w-full items-center justify-center rounded-xl border-2 border-dashed border-gray-300 text-gray-300 hover:border-gray-400 hover:text-gray-400"
                  onClick={() =>
                    change({
                      dialog: "Add Todo",
                      newTask: { name: "", about: "" },
                    })
                  }
                >
                  <Glyph name="addBox" className="text-xl" />
                </button>
              )}
              {status === 0 && !list.length && (
                <div className="mb-2 rounded-xl border-l-4 border-tracker-500 bg-white p-2 font-semibold shadow-sm">
                  Nothing to work on? Try adding a new task.{" "}
                  <Glyph name="happy" className="inline" />
                </div>
              )}
              <div className="tracker-tasks" data-own-scroll="down">
                {list.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Tasks;
