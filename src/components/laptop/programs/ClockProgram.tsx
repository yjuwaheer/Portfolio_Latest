import React, { useState } from "react";
// Components
import Icon from "../Icon";
import Segments from "../Segments";
import useTick from "../useTick";
// Context
import { useScreen } from "../../../contexts/LaptopContext";
// Lib
import { ClockTab } from "../../../lib/laptop/Computer";
import {
  apart,
  CITIES,
  dayIn,
  inStJohnsTime,
  leftOf,
  lengthName,
  offsetOf,
  ownZone,
  pad,
  ranFor,
  timeIn,
  timeOf,
} from "../../../lib/laptop/clock";
import { ST_JOHNS } from "../../../lib/laptop/time";

const MINUTE = 60 * 1000;
const PRESETS = [1, 3, 5, 10, 15, 25, 45];
const TABS: [ClockTab, string][] = [
  ["world", "World"],
  ["alarms", "Alarms"],
  ["timer", "Timer"],
  ["stopwatch", "Stopwatch"],
];

const World = () => {
  const { computer, state } = useScreen();
  const { cities } = state.clock;
  const { hours24, now } = state;
  const mine = ownZone();
  const homeOffset = offsetOf(ST_JOHNS, now);
  const homeDay = dayIn(ST_JOHNS, now);
  const yours =
    mine &&
    mine !== ST_JOHNS &&
    !cities.some((city) => CITIES[city]?.[1] === mine);

  // [key, name, time zone, what it is to you]
  const rows: [string, string, string, string?][] = [
    ["home", "St. John’s", ST_JOHNS, "This laptop’s home"],
    ...(yours
      ? [
          [
            "here",
            (mine as string).split("/").pop()?.replace(/_/g, " ") || "",
            mine as string,
            "Where you are",
          ] as [string, string, string, string],
        ]
      : []),
    ...cities
      .filter((city) => CITIES[city])
      .map((city) => [city, CITIES[city][0], CITIES[city][1]] as [string, string, string]),
  ];

  return (
    <div className="os-clock-world">
      <ul className="os-cities">
        {rows.map(([key, name, zone, tag]) => {
          const day = dayIn(zone, now);
          const word = day === homeDay ? "Today" : day > homeDay ? "Tomorrow" : "Yesterday";
          const away = apart(offsetOf(zone, now) - homeOffset);
          const about =
            key === "home"
              ? tag
              : `${tag ? `${tag}, ${word.toLowerCase()}` : word}, ${away}`;
          return (
            <li key={key}>
              <div>
                <b>{name}</b>
                <span>{about}</span>
              </div>
              <em>{timeIn(zone, now, hours24)}</em>
              {!tag && (
                <button
                  type="button"
                  className="os-square"
                  aria-label={`Remove ${name}`}
                  onClick={() =>
                    computer.put("clock", {
                      cities: cities.filter((other) => other !== key),
                    })
                  }
                >
                  <Icon name="cross" size={16} />
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <label className="os-add-city">
        Add a city
        <select
          value=""
          onChange={(event) => {
            const city = event.target.value;
            if (city) computer.put("clock", { cities: [...cities, city] });
          }}
        >
          <option value="">Choose…</option>
          {Object.entries(CITIES)
            .filter(([key]) => !cities.includes(key))
            .map(([key, [name]]) => (
              <option key={key} value={key}>
                {name}
              </option>
            ))}
        </select>
      </label>
    </div>
  );
};

const Alarms = () => {
  const { computer, state } = useScreen();
  const { alarms } = state.clock;
  const [adding, setAdding] = useState(false);

  const save = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const time = (form.elements.namedItem("time") as HTMLInputElement).value;
    const name = (form.elements.namedItem("name") as HTMLInputElement).value;
    const [hour, minute] = (time || "07:00").split(":").map(Number);
    computer.addAlarm(hour, minute, name);
    setAdding(false);
  };

  return (
    <div className="os-clock-alarms">
      {alarms.length ? (
        <ul className="os-alarms">
          {alarms.map((alarm) => {
            const when = timeOf(`${pad(alarm.hour)}:${pad(alarm.minute)}`, state.hours24);
            return (
              <li key={alarm.id}>
                <div>
                  <b>{when}</b>
                  <span>{alarm.name || "Alarm"}</span>
                </div>
                <button
                  type="button"
                  className="os-square"
                  aria-label={`Delete the ${when} alarm`}
                  onClick={() => computer.changeAlarm(alarm.id, null)}
                >
                  <Icon name="bin" size={17} />
                </button>
                <input
                  type="checkbox"
                  role="switch"
                  aria-label={`Alarm at ${when}`}
                  checked={alarm.on}
                  onChange={(event) =>
                    computer.changeAlarm(alarm.id, { on: event.target.checked })
                  }
                />
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="os-nothing">No alarms yet.</p>
      )}
      {adding ? (
        <form className="os-new-alarm" onSubmit={save}>
          <input name="time" type="time" defaultValue="07:00" aria-label="Time" required />
          <input
            name="name"
            className="os-input"
            placeholder="Name, if you like"
            aria-label="Name"
          />
          <button type="submit" className="os-button os-button-main">
            Save
          </button>
          <button type="button" className="os-button" onClick={() => setAdding(false)}>
            Cancel
          </button>
        </form>
      ) : (
        <button type="button" className="os-button" onClick={() => setAdding(true)}>
          <Icon name="plus" size={16} thickness={2.6} />
          New alarm
        </button>
      )}
      <p className="os-small-print">
        Alarms ring at St. John’s time while the laptop is on.
      </p>
    </div>
  );
};

const RING = 552.9;

const TimerPart = () => {
  const { computer, state } = useScreen();
  const { timer } = state.clock;
  const left = timer.running ? Math.max(0, timer.end - Date.now()) : timer.left;
  const share = timer.length ? Math.min(1, left / timer.length) : 0;
  const fresh = !timer.running && timer.left === timer.length;
  const rings = inStJohnsTime(new Date(Date.now() + left), state.hours24);

  return (
    <div className="os-clock-timer">
      <div className="os-ring" role="timer" aria-label={`${leftOf(left)} left`}>
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <circle cx={100} cy={100} r={88} className="os-ring-track" />
          <circle
            cx={100}
            cy={100}
            r={88}
            className="os-ring-done"
            style={{ strokeDasharray: RING, strokeDashoffset: RING * (1 - share) }}
          />
        </svg>
        <b>{leftOf(left)}</b>
        <span>
          {timer.running
            ? `Rings at ${rings}`
            : fresh
            ? `${lengthName(timer.length)} timer`
            : "Paused"}
        </span>
      </div>
      {fresh && (
        <div className="os-presets" role="group" aria-label="How long">
          {PRESETS.map((minutes) => (
            <button
              key={minutes}
              type="button"
              className="os-button"
              aria-pressed={timer.length === minutes * MINUTE}
              onClick={() => computer.timer("set", minutes * MINUTE)}
            >
              {minutes} min
            </button>
          ))}
        </div>
      )}
      <div className="os-clock-buttons">
        <button
          type="button"
          className="os-button"
          disabled={fresh}
          onClick={() => computer.timer("reset")}
        >
          Reset
        </button>
        <button type="button" className="os-button" onClick={() => computer.timer("add")}>
          +1 min
        </button>
        <button
          type="button"
          className="os-button os-button-main"
          data-first=""
          onClick={() => computer.timer(timer.running ? "pause" : "go")}
        >
          {timer.running ? "Pause" : fresh ? "Start" : "Resume"}
        </button>
      </div>
    </div>
  );
};

const StopwatchPart = () => {
  const { computer, state } = useScreen();
  const { stopwatch } = state.clock;
  const { running, laps } = stopwatch;
  const ran = stopwatch.ran + (running ? Date.now() - stopwatch.from : 0);

  return (
    <div className="os-clock-stopwatch">
      <b className="os-stopwatch" role="timer">
        {ranFor(ran)}
      </b>
      <div className="os-clock-buttons">
        <button
          type="button"
          className="os-button"
          disabled={!ran}
          onClick={() => computer.stopwatch(running ? "lap" : "reset")}
        >
          {running ? "Lap" : "Reset"}
        </button>
        <button
          type="button"
          className={`os-button ${running ? "os-button-bad" : "os-button-main"}`}
          data-first=""
          onClick={() => computer.stopwatch(running ? "stop" : "go")}
        >
          {running ? "Stop" : ran ? "Carry on" : "Start"}
        </button>
      </div>
      {laps.length > 0 && (
        <ol className="os-laps">
          {laps.map((at, index) => (
            <li key={laps.length - index}>
              <span>Lap {laps.length - index}</span>
              <span>{ranFor(at - (laps[index + 1] || 0))}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
};

const ClockProgram = () => {
  const { computer, state } = useScreen();
  const { tab, stopwatch } = state.clock;
  const moving = tab === "timer" || tab === "stopwatch";
  useTick(tab === "stopwatch" && stopwatch.running ? 41 : 500, moving);

  return (
    <div className="os-clock os-column">
      <div className="os-bar">
        <Segments
          label="Clock"
          choices={TABS}
          value={tab}
          onPick={(next) => computer.put("clock", { tab: next })}
        />
      </div>
      {tab === "world" && <World />}
      {tab === "alarms" && <Alarms />}
      {tab === "timer" && <TimerPart />}
      {tab === "stopwatch" && <StopwatchPart />}
    </div>
  );
};

export default ClockProgram;
