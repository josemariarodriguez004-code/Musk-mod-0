import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Droplets,
  Gauge,
  Heart,
  LoaderCircle,
  MapPin,
  RefreshCw,
  Sunrise,
  Sunset,
  Thermometer,
  Wind,
} from "lucide-react";
import WeatherIcon from "./WeatherIcon";
import useForecast from "../hooks/useForecast";
import { usePlaces, cityPath } from "../hooks/usePlaces";
import {
  formatTemperature,
  formatWind,
  formatPercent,
  getWeatherInfo,
  formatCityDate,
  formatCityTime,
} from "../lib/weather";

export function FavoriteButton({ city, className = "" }) {
  const { isFavorite, toggleFavorite } = usePlaces();
  const saved = isFavorite(city);
  return (
    <button
      type="button"
      className={`favorite-button ${saved ? "is-favorite" : ""} ${className}`}
      aria-pressed={saved}
      aria-label={`${saved ? "Quitar" : "Guardar"} ${city.name} ${saved ? "de" : "en"} favoritos`}
      onClick={() => toggleFavorite(city)}
    >
      <Heart
        size={20}
        fill={saved ? "currentColor" : "none"}
        strokeWidth={1.7}
      />
    </button>
  );
}

export function LoadingPanel({ compact = false }) {
  return (
    <div className={`loading-panel ${compact ? "compact" : ""}`} role="status">
      <LoaderCircle size={23} className="spin" />
      <span>Consultando el tiempo…</span>
    </div>
  );
}

export function ErrorPanel({ error, retry, compact = false }) {
  return (
    <div className={`error-panel ${compact ? "compact" : ""}`} role="alert">
      <span className="error-symbol">!</span>
      <p>{error}</p>
      <button type="button" className="button button-secondary" onClick={retry}>
        <RefreshCw size={15} /> Reintentar
      </button>
    </div>
  );
}

export function WeatherCard({ city }) {
  const { data, status, error, retry } = useForecast(city);
  return (
    <article className="city-card">
      <div className="city-card-top">
        <div>
          <Link className="city-name-link" to={cityPath(city)}>
            <h3>{city.name}</h3>
          </Link>
          <p>{city.country || "Ubicación seleccionada"}</p>
        </div>
        <FavoriteButton city={city} />
      </div>
      {status === "loading" && <LoadingPanel compact />}
      {status === "error" && <ErrorPanel compact error={error} retry={retry} />}
      {status === "success" && (
        <>
          <div className="city-card-weather">
            <div>
              <strong>
                {formatTemperature(data.current.temperature, { unit: false })}
              </strong>
              <p>
                {
                  getWeatherInfo(data.current.weatherCode, data.current.isDay)
                    .label
                }
              </p>
            </div>
            <WeatherIcon
              code={data.current.weatherCode}
              isDay={data.current.isDay}
              size={65}
            />
          </div>
          <div className="city-card-bottom">
            <span>
              <Wind size={14} /> {formatWind(data.current.windSpeed)}
            </span>
            <Link to={cityPath(city)}>
              Ver previsión <ArrowUpRight size={15} />
            </Link>
          </div>
        </>
      )}
    </article>
  );
}

export function WeatherHero({ city, data, detail = false, retry }) {
  const { current, daily } = data;
  const firstDay = daily?.[0];
  const condition = getWeatherInfo(current.weatherCode, current.isDay);
  return (
    <section
      className="weather-hero"
      aria-label={`Tiempo actual en ${city.name}`}
    >
      <div className="hero-decor hero-decor-one" aria-hidden="true" />
      <div className="hero-decor hero-decor-two" aria-hidden="true" />
      <div className="hero-topline">
        <span className="hero-kicker">
          <span className="live-dot" /> AHORA EN TU CIUDAD
        </span>
        <FavoriteButton city={city} className="hero-favorite" />
      </div>
      <div className="hero-main">
        <div className="hero-location">
          <p>
            <MapPin size={16} /> {city.country || "Ubicación seleccionada"}
          </p>
          {detail ? (
            <p className="hero-city-name">{city.name}</p>
          ) : (
            <h2>{city.name}</h2>
          )}
          <span className="hero-date">
            {formatCityDate(current.time, {
              weekday: true,
              day: true,
              month: true,
            })}{" "}
            · {formatCityTime(current.time)}
          </span>
          <div className="hero-temperature">
            <strong>
              {formatTemperature(current.temperature, { unit: false })}
            </strong>
            <div>
              <span>{condition.label}</span>
              <small>
                Sensación de{" "}
                {formatTemperature(current.apparentTemperature, {
                  unit: false,
                })}
              </small>
            </div>
          </div>
        </div>
        <WeatherIcon
          code={current.weatherCode}
          isDay={current.isDay}
          size={130}
          className="hero-weather-icon"
        />
      </div>
      <div className="hero-footer">
        <span>
          Máx. {formatTemperature(firstDay?.max, { unit: false })}
          <i /> Mín. {formatTemperature(firstDay?.min, { unit: false })}
        </span>
        <div>
          {retry && (
            <button
              className="hero-refresh"
              type="button"
              onClick={retry}
              aria-label="Actualizar el tiempo"
            >
              <RefreshCw size={14} />
            </button>
          )}
          {!detail && (
            <Link to={cityPath(city)}>
              Previsión completa <ArrowUpRight size={16} />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

export function MetricCards({ data }) {
  const metrics = [
    {
      label: "Sensación térmica",
      value: formatTemperature(data.current.apparentTemperature),
      hint: "Así se siente fuera",
      Icon: Thermometer,
      color: "peach",
    },
    {
      label: "Humedad",
      value: formatPercent(data.current.humidity),
      hint: "Humedad relativa",
      Icon: Droplets,
      color: "blue",
    },
    {
      label: "Viento",
      value: formatWind(data.current.windSpeed),
      hint: "Velocidad a 10 metros",
      Icon: Wind,
      color: "purple",
    },
    {
      label: "Precipitación",
      value:
        data.current.precipitation == null
          ? "—"
          : `${data.current.precipitation.toLocaleString("es-ES", { maximumFractionDigits: 1 })} mm`,
      hint: "En el último intervalo",
      Icon: Gauge,
      color: "green",
    },
  ];
  return (
    <div className="metric-grid">
      {metrics.map(({ label, value, hint, Icon, color }) => (
        <article className="metric-card" key={label}>
          <span className={`metric-icon ${color}`}>
            <Icon size={20} strokeWidth={1.7} />
          </span>
          <p>{label}</p>
          <strong>{value}</strong>
          <small>{hint}</small>
        </article>
      ))}
    </div>
  );
}

export function HourlyForecast({ data, compact = false }) {
  const hours = (data.hourly || [])
    .filter(
      (hour) =>
        !data.current.time ||
        hour.time.slice(0, 13) >= data.current.time.slice(0, 13),
    )
    .slice(0, compact ? 8 : 24)
    .map((hour) => {
      // Cada fecha tiene su propio amanecer/atardecer local. No se utilizan
      // horas fijas ni el isDay actual para adivinar las horas siguientes.
      const date = hour.time.slice(0, 10);
      const day = data.daily?.find((item) => item.date === date);
      const hasPeriod =
        day?.sunrise?.startsWith(date) &&
        day?.sunset?.startsWith(date) &&
        day.sunrise < day.sunset;
      return {
        ...hour,
        isDay: hasPeriod
          ? hour.time >= day.sunrise && hour.time < day.sunset
          : null,
      };
    });
  const [selected, setSelected] = useState(0);
  const active = hours[Math.min(selected, Math.max(hours.length - 1, 0))];
  const valid = hours.map((hour) => hour.temperature).filter(Number.isFinite);
  const min = valid.length ? Math.min(...valid) - 2 : 0;
  const max = valid.length ? Math.max(...valid) + 2 : 10;
  const points = hours.map((hour, index) => ({
    x: 25 + (index / Math.max(hours.length - 1, 1)) * 650,
    y:
      120 -
      (((Number.isFinite(hour.temperature) ? hour.temperature : min) - min) /
        Math.max(max - min, 1)) *
        90,
  }));
  // Una serie incompleta conserva sus etiquetas, pero no dibuja una curva
  // que pudiera hacer pasar un dato ausente por una temperatura medida.
  const completeSeries = valid.length === hours.length;
  const line = points.map((point) => `${point.x},${point.y}`).join(" ");
  return (
    <section
      className="panel forecast-panel"
      aria-labelledby={compact ? "hours-title-home" : "hours-title-detail"}
    >
      <div className="section-heading">
        <div>
          <span className="section-eyebrow">PLANIFICA TU DÍA</span>
          <h2 id={compact ? "hours-title-home" : "hours-title-detail"}>
            Las próximas horas
          </h2>
        </div>
        {active && (
          <span className="hourly-active">
            <strong>
              {formatTemperature(active.temperature, { unit: false })}
            </strong>{" "}
            a las {formatCityTime(active.time)}
          </span>
        )}
      </div>
      {!hours.length ? (
        <p className="muted empty-inline">
          La previsión por horas no está disponible.
        </p>
      ) : (
        <>
          <div className="chart-container">
            {completeSeries ? (
              <svg
                viewBox="0 0 700 150"
                role="img"
                aria-label="Evolución prevista de la temperatura por horas"
              >
                <defs>
                  <linearGradient
                    id={compact ? "chart-fill-home" : "chart-fill-detail"}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#9874ce" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#9874ce" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[35, 75, 115].map((y) => (
                  <line
                    key={y}
                    x1="20"
                    x2="680"
                    y1={y}
                    y2={y}
                    stroke="#eeeaf4"
                    strokeDasharray="4 5"
                  />
                ))}
                <polygon
                  points={`25,145 ${line} 675,145`}
                  fill={`url(#${compact ? "chart-fill-home" : "chart-fill-detail"})`}
                />
                <polyline
                  points={line}
                  fill="none"
                  stroke="#865bb8"
                  strokeWidth="3"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                {points.map((point, index) => (
                  <circle
                    key={index}
                    cx={point.x}
                    cy={point.y}
                    r={index === selected ? 5 : 3}
                    fill={index === selected ? "#dfb86e" : "#865bb8"}
                    stroke="white"
                    strokeWidth="2"
                  />
                ))}
              </svg>
            ) : (
              <p className="chart-unavailable muted">
                No hay datos suficientes para dibujar la evolución. Puedes
                consultar cada hora debajo.
              </p>
            )}
          </div>
          <div
            className={`hour-list ${compact ? "compact-hours" : ""}`}
            aria-label="Seleccionar hora de la previsión"
          >
            {hours.map((hour, index) => (
              <button
                key={hour.time}
                type="button"
                className={`hour-button ${index === selected ? "is-selected" : ""}`}
                aria-pressed={index === selected}
                aria-label={`Previsión de las ${formatCityTime(hour.time)}: ${formatTemperature(hour.temperature)}. ${getWeatherInfo(hour.weatherCode, hour.isDay ?? true).label}, ${hour.isDay === null ? "ciclo día/noche no disponible" : hour.isDay ? "de día" : "de noche"}`}
                onClick={() => setSelected(index)}
              >
                <span>{index === 0 ? "Ahora" : formatCityTime(hour.time)}</span>
                <WeatherIcon
                  code={hour.weatherCode}
                  isDay={hour.isDay}
                  size={25}
                />
                <strong>
                  {formatTemperature(hour.temperature, { unit: false })}
                </strong>
                <small>
                  <Droplets size={10} />{" "}
                  {formatPercent(hour.precipitationProbability)}
                </small>
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export function DailyForecast({ data }) {
  return (
    <section className="panel daily-panel">
      <div className="section-heading">
        <div>
          <span className="section-eyebrow">MIRA UN POCO MÁS ALLÁ</span>
          <h2>Los próximos 7 días</h2>
        </div>
        <span className="small-badge">Previsión diaria</span>
      </div>
      <div className="daily-list">
        {(data.daily || []).map((day, index) => (
          <div className="daily-row" key={day.date}>
            <span className="daily-day">
              {index === 0
                ? "Hoy"
                : formatCityDate(day.date, { weekday: true })}
              <small>
                {formatCityDate(day.date, { day: true, month: true })}
              </small>
            </span>
            <WeatherIcon code={day.weatherCode} size={31} />
            <span className="daily-condition">
              {getWeatherInfo(day.weatherCode).label}
            </span>
            <span className="daily-rain">
              <Droplets size={13} />{" "}
              {formatPercent(day.precipitationProbability)}
            </span>
            <span className="daily-temperatures">
              <strong>{formatTemperature(day.max, { unit: false })}</strong>
              <small>{formatTemperature(day.min, { unit: false })}</small>
            </span>
          </div>
        ))}
      </div>
      {!data.daily?.length && (
        <p className="empty-inline muted">
          La previsión diaria no está disponible.
        </p>
      )}
    </section>
  );
}

export function SunPanel({ data }) {
  const day = data.daily?.[0];
  return (
    <section className="sun-panel">
      <span className="section-eyebrow">EL RITMO DEL DÍA</span>
      <h2>De sol a sol</h2>
      <div className="sun-arc" aria-hidden="true">
        <div />
        <span>☀</span>
      </div>
      <div className="sun-times">
        <p>
          <Sunrise size={21} />
          <span>
            Amanecer
            <strong>{day?.sunrise ? formatCityTime(day.sunrise) : "—"}</strong>
          </span>
        </p>
        <p>
          <Sunset size={21} />
          <span>
            Atardecer
            <strong>{day?.sunset ? formatCityTime(day.sunset) : "—"}</strong>
          </span>
        </p>
      </div>
      <p className="sun-footnote">Horarios locales de la ciudad.</p>
    </section>
  );
}
