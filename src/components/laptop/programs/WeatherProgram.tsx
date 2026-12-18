import React, { useEffect } from "react";
// Components
import Offline from "../Offline";
import WeatherIcon from "../WeatherIcon";
// Context
import { useScreen } from "../../../contexts/LaptopContext";
// Lib
import { hourName, inStJohnsTime, sunTimes } from "../../../lib/laptop/clock";
import { dayAfter } from "../../../lib/laptop/calendar";
import { dayOf } from "../../../lib/laptop/time";
import { forecastOf } from "../../../lib/laptop/weather";

const WeatherProgram = () => {
  const { computer, state } = useScreen();
  const { controls, now, hours24 } = state;
  const forecast = forecastOf(state);

  useEffect(() => {
    if (controls.wifi) computer.getWeather();
  }, [computer, controls.wifi]);

  if (!controls.wifi) return <Offline />;
  if (!forecast) {
    return (
      <div className="os-page os-page-center">
        <p role="status">Getting the weather…</p>
      </div>
    );
  }

  const [rise, set] = sunTimes(now).map((time) => inStJohnsTime(time, hours24));
  const lowest = Math.min(...forecast.days.map(({ low }) => low));
  const highest = Math.max(...forecast.days.map(({ high }) => high));
  const range = highest - lowest || 1;
  const today = dayOf(now);
  const dayName = (away: number) => {
    if (!away) return "Today";
    const { year, month, day } = dayAfter(today, away);
    return new Date(year, month, day).toLocaleDateString("en-US", {
      weekday: "short",
    });
  };

  return (
    <div className="os-weather" tabIndex={0} data-first="">
      <section className="os-weather-now" aria-label="Now">
        <span>St. John’s</span>
        <b>{forecast.now.temperature}°</b>
        <span className="os-weather-kind">
          <WeatherIcon kind={forecast.now.kind} size={30} />
          {forecast.now.name}
        </span>
        <dl>
          <dt>Feels like</dt>
          <dd>{forecast.now.feels}°</dd>
          <dt>Wind</dt>
          <dd>{forecast.now.wind} km/h</dd>
          <dt>Gusts</dt>
          <dd>{forecast.now.gusts} km/h</dd>
          <dt>Sunrise</dt>
          <dd>{rise}</dd>
          <dt>Sunset</dt>
          <dd>{set}</dd>
        </dl>
        <p className="os-small-print">
          {forecast.real
            ? "Weather data by Open-Meteo.com."
            : "Open-Meteo could not be reached, so this forecast is made up."}
        </p>
      </section>
      <section className="os-weather-more">
        <h3>Next 12 hours</h3>
        <ol className="os-hours">
          {forecast.hours.map(({ hour, kind, temperature }, index) => (
            <li key={index}>
              <span>{index ? hourName(hour, hours24) : "Now"}</span>
              <WeatherIcon kind={kind} size={26} />
              <b>{temperature}°</b>
            </li>
          ))}
        </ol>
        <h3>This week</h3>
        <ol className="os-week">
          {forecast.days.map(({ kind, name, low, high }, away) => (
            <li
              key={away}
              aria-label={`${dayName(away)}, ${name}, ${low} to ${high} degrees`}
            >
              <span aria-hidden="true">{dayName(away)}</span>
              <WeatherIcon kind={kind} size={24} />
              <span className="os-low" aria-hidden="true">
                {low}°
              </span>
              <i aria-hidden="true">
                <i
                  style={{
                    left: `${((low - lowest) / range) * 100}%`,
                    right: `${((highest - high) / range) * 100}%`,
                  }}
                />
              </i>
              <span aria-hidden="true">{high}°</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
};

export default WeatherProgram;
