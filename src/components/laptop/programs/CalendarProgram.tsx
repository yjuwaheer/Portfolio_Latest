import React, { useState } from "react";
// Components
import Icon from "../Icon";
// Context
import { useScreen } from "../../../contexts/LaptopContext";
// Lib
import { eventsOn } from "../../../lib/laptop/calendar";
import { timeOf } from "../../../lib/laptop/clock";
import { Day, dayOf } from "../../../lib/laptop/time";

const WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const CalendarProgram = () => {
  const { computer, state } = useScreen();
  const { calendar, events, now, hours24 } = state;
  const today = dayOf(now);
  const shown = new Date(today.year, today.month + calendar.at, 1);
  const year = shown.getFullYear();
  const month = shown.getMonth();
  const first = shown.getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const picked: Day =
    calendar.picked || (calendar.at ? { year, month, day: 1 } : today);
  const onPicked = eventsOn(events, picked);
  const [name, setName] = useState("");
  const [time, setTime] = useState("");

  const go = (at: number) => computer.put("calendar", { at, picked: undefined });
  const add = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    computer.addEvent(picked, name, time);
    setName("");
    setTime("");
  };
  const long = (day: Day) =>
    new Date(day.year, day.month, day.day).toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });

  return (
    <div className="os-calendar-program os-column">
      <div className="os-bar">
        <button
          type="button"
          className="os-square"
          aria-label="Last month"
          onClick={() => go(calendar.at - 1)}
        >
          <Icon name="back" />
        </button>
        <button
          type="button"
          className="os-square"
          aria-label="Next month"
          onClick={() => go(calendar.at + 1)}
        >
          <Icon name="forward" />
        </button>
        <b aria-live="polite">
          {shown.toLocaleString("en-US", { month: "long", year: "numeric" })}
        </b>
        <button
          type="button"
          className="os-button os-end"
          disabled={!calendar.at && !calendar.picked}
          onClick={() => go(0)}
        >
          Today
        </button>
      </div>
      <div className="os-calendar-body">
        <div
          className="os-month"
          role="group"
          aria-label={shown.toLocaleString("en-US", { month: "long" })}
        >
          {WEEK.map((day) => (
            <span key={day} className="os-weekday">
              {day}
            </span>
          ))}
          {Array.from({ length: first }, (_, index) => (
            <span key={`before${index}`} />
          ))}
          {Array.from({ length: days }, (_, index) => {
            const day = { year, month, day: index + 1 };
            const on = eventsOn(events, day);
            const isToday = !calendar.at && day.day === today.day;
            const isPicked =
              picked.year === year && picked.month === month && picked.day === day.day;
            const label =
              long(day) +
              (isToday ? ", today" : "") +
              (on.length ? `, ${on.map((event) => event.name).join(", ")}` : "");
            return (
              <button
                key={day.day}
                type="button"
                className="os-day"
                data-today={isToday ? "" : undefined}
                aria-pressed={isPicked}
                aria-label={label}
                onClick={() => computer.put("calendar", { picked: day })}
              >
                <i>{day.day}</i>
                {on.slice(0, 2).map((event) => (
                  <em key={event.id} data-holiday={event.holiday ? "" : undefined}>
                    {event.name}
                  </em>
                ))}
                {on.length > 2 && <em data-more="">{on.length - 2} more</em>}
              </button>
            );
          })}
          {Array.from({ length: 42 - first - days }, (_, index) => (
            <span key={`after${index}`} />
          ))}
        </div>
        <aside className="os-day-side">
          <h3>{long(picked)}</h3>
          {onPicked.length ? (
            <ul>
              {onPicked.map((event) => (
                <li key={event.id} data-holiday={event.holiday ? "" : undefined}>
                  <span>{event.holiday ? "Holiday" : timeOf(event.time, hours24)}</span>
                  <b>{event.name}</b>
                  {!event.holiday && (
                    <button
                      type="button"
                      className="os-link"
                      onClick={() => computer.dropEvent(event.id)}
                    >
                      Delete
                    </button>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="os-quiet">Nothing on this day.</p>
          )}
          <form className="os-new-event" onSubmit={add}>
            <input
              className="os-input"
              aria-label="Name of a new event"
              placeholder="New event"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <div>
              <input
                type="time"
                aria-label="Time, or leave it empty for all day"
                value={time}
                onChange={(event) => setTime(event.target.value)}
              />
              <button
                type="submit"
                className="os-button os-button-main"
                disabled={!name.trim()}
              >
                Add
              </button>
            </div>
          </form>
          <p className="os-small-print">
            Holidays are Newfoundland and Labrador’s. You get a notification when
            an event starts.
          </p>
        </aside>
      </div>
    </div>
  );
};

export default CalendarProgram;
