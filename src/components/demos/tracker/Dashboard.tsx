import React from "react";
// Components
import Chart from "./Chart";
import Dot from "./Dot";
// Data
import { STATUSES, useTracker } from "./state";

const TILE =
  "flex min-w-0 flex-col items-center justify-center rounded-lg bg-white p-3";
// Between the four columns, and on both sides of them.
const GAP = 16;
const SIDES = 40;

const Count = ({ count }: { count: number }) => (
  <div className="text-5xl font-black">{count}</div>
);

// "width" is that of the whole window.
const Dashboard = ({ width }: { width: number }) => {
  const [{ tasks, projects }] = useTracker();
  const byStatus = STATUSES.map(
    (_, status) => tasks.filter((task) => task.status === status).length
  );
  // Projects have no status in the app, so they are all still to do.
  const groups = [
    {
      name: "PROJECTS",
      total: projects.length,
      counts: [projects.length, 0, 0],
    },
    { name: "TASKS", total: tasks.length, counts: byStatus },
  ];

  const column = (width - Math.round(width / 6) - SIDES - GAP * 3) / 4;
  const chartWidth = Math.floor(column * 2 + GAP - 24);

  return (
    <div className="flex flex-col p-5">
      <div className="text-xl font-bold text-tracker-900">Welcome back!</div>
      <div className="mb-7 text-gray-400">
        You have{" "}
        <span className="font-semibold text-black">
          {byStatus[0] + byStatus[1]} tasks
        </span>{" "}
        to complete
      </div>
      <div className="grid grid-cols-4 gap-4">
        {groups.map(({ name, total }) => (
          <div key={name} className={`col-span-2 ${TILE}`}>
            <Count count={total} />
            <div className="font-medium text-gray-600">{name}</div>
          </div>
        ))}
        {groups.map(({ name, counts }) =>
          ["To Do", "In Progress"].map((label, status) => (
            <div key={name + label} className={TILE}>
              <Count count={counts[status]} />
              <div className="flex items-center font-medium text-gray-600">
                <Dot className={STATUSES[status].dot} />
                {label}
              </div>
            </div>
          ))
        )}
        {groups.map(({ name, counts }) => (
          <div key={name} className={`col-span-2 row-span-4 h-80 ${TILE}`}>
            <Chart name={name} counts={counts} width={chartWidth} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
