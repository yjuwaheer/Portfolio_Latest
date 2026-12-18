import React from "react";
// Components
import WeatherIcon from "./WeatherIcon";
// Context
import { useScreen } from "../../contexts/LaptopContext";
// Lib
import { comingUp, whenOf } from "../../lib/laptop/calendar";
import { clockOf, dayOf, inStJohns, minuteOf } from "../../lib/laptop/time";
import { forecastOf } from "../../lib/laptop/weather";

const INK = "#17151F";

// The time, the weather and what's next, on the desktop.
const Widgets = () => {
  const { computer, state, wide } = useScreen();
  const { now, hours24, events } = state;
  const forecast = forecastOf(state);
  const today = dayOf(now);
  const next = comingUp(events, today, 10, 3);
  const minutes = minuteOf(now);
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;

  const clock = (
    <button
      key="clock"
      type="button"
      className="os-widget os-widget-small os-widget-clock"
      aria-label={`Clock. ${clockOf(now, hours24)} in St. John’s`}
      onClick={() => computer.start("clock")}
    >
      <svg viewBox="0 0 100 100" className="os-clock-face" aria-hidden="true">
        <circle cx={50} cy={50} r={47} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
        {Array.from({ length: 12 }, (_, index) => (
          <path
            key={index}
            d={`M50 8v${index % 3 ? 5 : 9}`}
            stroke={index % 3 ? "#77758A" : INK}
            strokeWidth={index % 3 ? 2 : 3.5}
            strokeLinecap="round"
            transform={`rotate(${index * 30} 50 50)`}
          />
        ))}
        <path
          d="M50 50V26"
          stroke={INK}
          strokeWidth={5}
          strokeLinecap="round"
          transform={`rotate(${((hour % 12) + minute / 60) * 30} 50 50)`}
        />
        <path
          d="M50 50V15"
          stroke={INK}
          strokeWidth={3}
          strokeLinecap="round"
          transform={`rotate(${minute * 6} 50 50)`}
        />
        <circle cx={50} cy={50} r={4} fill="#E0402F" />
      </svg>
      <span>St. John’s</span>
    </button>
  );

  const weather = (
    <button
      key="weather"
      type="button"
      className="os-widget os-widget-small os-widget-weather"
      aria-label={
        forecast
          ? `Weather. ${forecast.now.temperature} degrees, ${forecast.now.name} in St. John’s`
          : "Weather"
      }
      onClick={() => computer.start("weather")}
    >
      <span>St. John’s</span>
      {forecast ? (
        <>
          <b>{forecast.now.temperature}°</b>
          <WeatherIcon kind={forecast.now.kind} size={28} />
          <span>{forecast.now.name}</span>
          <span>
            High {forecast.days[0].high}°, low {forecast.days[0].low}°
          </span>
        </>
      ) : (
        <b>…</b>
      )}
    </button>
  );

  const calendar = (
    <button
      key="calendar"
      type="button"
      className="os-widget os-widget-calendar"
      aria-label={`Calendar. ${inStJohns(now, {
        weekday: "long",
        month: "long",
        day: "numeric",
      })}`}
      onClick={() => computer.start("calendar")}
    >
      <span className="os-widget-day">
        <span>{inStJohns(now, { weekday: "long" })}</span>
        <b>{today.day}</b>
      </span>
      <ul>
        {next.length ? (
          next.map((event) => (
            <li key={`${event.id}.${event.away}`}>
              <b>{event.name}</b>
              <span>{whenOf(event, today, hours24)}</span>
            </li>
          ))
        ) : (
          <li>
            <span>Nothing on this week.</span>
          </li>
        )}
      </ul>
    </button>
  );

  return (
    <div
      className="os-widgets"
      onContextMenu={(event) => {
        if (!wide) return;
        event.stopPropagation();
        computer.openMenu(event, [
          { name: "Hide Widgets", act: () => computer.set({ widgets: false }) },
        ]);
      }}
    >
      {wide ? [clock, weather, calendar] : [weather, clock]}
    </div>
  );
};

export default Widgets;
