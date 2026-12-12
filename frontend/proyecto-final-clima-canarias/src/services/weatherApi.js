import axios from "axios";
import { normalizeCity } from "../lib/cities.js";

/**
 * Servicio público para este proyecto educativo, sin clave ni credenciales.
 * Documentación y atribución: https://open-meteo.com/en/docs
 * Búsqueda de localidades: https://open-meteo.com/en/docs/geocoding-api
 */
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const TIMEOUT_MS = 15_000;

const CURRENT_VARIABLES = [
  "temperature_2m",
  "apparent_temperature",
  "relative_humidity_2m",
  "wind_speed_10m",
  "wind_direction_10m",
  "precipitation",
  "weather_code",
  "is_day",
];
const HOURLY_VARIABLES = [
  "temperature_2m",
  "precipitation_probability",
  "weather_code",
  "wind_speed_10m",
];
const DAILY_VARIABLES = [
  "temperature_2m_min",
  "temperature_2m_max",
  "weather_code",
  "sunrise",
  "sunset",
  "precipitation_probability_max",
  "wind_speed_10m_max",
];

/** Un error de dominio evita mostrar mensajes internos de Axios en la interfaz. */
export class WeatherApiError extends Error {
  constructor(message, code = "API_ERROR", cause) {
    super(message, { cause });
    this.name = "WeatherApiError";
    this.code = code;
  }
}

export function isRequestCanceled(error) {
  return (
    axios.isCancel(error) ||
    error?.code === "ERR_CANCELED" ||
    error?.name === "AbortError"
  );
}

function requestError(error) {
  // La cancelación al cambiar de ciudad no es un fallo y no debe generar alertas.
  if (isRequestCanceled(error) || error instanceof WeatherApiError)
    return error;
  if (error?.code === "ECONNABORTED" || error?.code === "ETIMEDOUT") {
    return new WeatherApiError(
      "La consulta ha tardado demasiado. Vuelve a intentarlo.",
      "TIMEOUT",
      error,
    );
  }
  if (error?.response?.status === 429) {
    return new WeatherApiError(
      "Se han realizado muchas consultas. Espera un momento y vuelve a intentarlo.",
      "RATE_LIMIT",
      error,
    );
  }
  if (error?.response) {
    return new WeatherApiError(
      "El servicio meteorológico no está disponible. Vuelve a intentarlo.",
      "API_ERROR",
      error,
    );
  }
  return new WeatherApiError(
    "No se pudo conectar. Comprueba tu conexión y vuelve a intentarlo.",
    "NETWORK",
    error,
  );
}

const isRecord = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

function numberOrNull(
  value,
  { min = -Infinity, max = Infinity, integer = false } = {},
) {
  // Number(null) sería cero: se acepta sólo un número que la API haya enviado.
  return typeof value === "number" &&
    Number.isFinite(value) &&
    value >= min &&
    value <= max &&
    (!integer || Number.isInteger(value))
    ? value
    : null;
}

function localDateOrNull(value, dateOnly = false) {
  if (typeof value !== "string") return null;
  const pattern = dateOnly
    ? /^(\d{4})-(\d{2})-(\d{2})$/
    : /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/;
  const match = pattern.exec(value);
  if (!match) return null;
  const [, year, month, day, hour = "0", minute = "0", second = "0"] = match;
  const [y, m, d, h, min, s] = [year, month, day, hour, minute, second].map(
    Number,
  );
  const date = new Date(Date.UTC(y, m - 1, d, h, min, s));
  return date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d &&
    date.getUTCHours() === h &&
    date.getUTCMinutes() === min &&
    date.getUTCSeconds() === s
    ? value
    : null;
}

function weatherCode(value) {
  return numberOrNull(value, { min: 0, max: 99, integer: true });
}

function seriesValue(series, key, index, range) {
  return numberOrNull(series[key]?.[index], range);
}

function validateSeries(series, variables, dateOnly) {
  if (
    !isRecord(series) ||
    !Array.isArray(series.time) ||
    series.time.length === 0
  )
    return false;
  if (series.time.some((time) => localDateOrNull(time, dateOnly) === null))
    return false;
  // Una serie ausente se representa con null; una serie de tipo/longitud erróneos
  // indica una respuesta incompatible, no una previsión válida.
  return variables.every(
    (key) =>
      series[key] === undefined ||
      series[key] === null ||
      (Array.isArray(series[key]) && series[key].length === series.time.length),
  );
}

function normalizeForecast(data) {
  if (
    !isRecord(data) ||
    data.error === true ||
    !isRecord(data.current) ||
    !localDateOrNull(data.current.time) ||
    typeof data.timezone !== "string" ||
    !data.timezone.trim() ||
    !validateSeries(data.hourly, HOURLY_VARIABLES, false) ||
    !validateSeries(data.daily, DAILY_VARIABLES, true)
  ) {
    throw new WeatherApiError(
      "El servicio devolvió datos incompletos o con un formato no válido.",
      "INVALID_DATA",
    );
  }

  const current = data.current;
  const hourly = data.hourly;
  const daily = data.daily;
  const dayValue = numberOrNull(current.is_day, {
    min: 0,
    max: 1,
    integer: true,
  });

  return {
    current: {
      time: current.time,
      temperature: numberOrNull(current.temperature_2m),
      apparentTemperature: numberOrNull(current.apparent_temperature),
      humidity: numberOrNull(current.relative_humidity_2m, {
        min: 0,
        max: 100,
      }),
      windSpeed: numberOrNull(current.wind_speed_10m, { min: 0 }),
      windDirection: numberOrNull(current.wind_direction_10m, {
        min: 0,
        max: 360,
      }),
      precipitation: numberOrNull(current.precipitation, { min: 0 }),
      weatherCode: weatherCode(current.weather_code),
      isDay: dayValue === null ? null : dayValue === 1,
    },
    hourly: hourly.time.slice(0, 72).map((time, index) => ({
      time,
      temperature: seriesValue(hourly, "temperature_2m", index),
      precipitationProbability: seriesValue(
        hourly,
        "precipitation_probability",
        index,
        { min: 0, max: 100 },
      ),
      weatherCode: weatherCode(hourly.weather_code?.[index]),
      windSpeed: seriesValue(hourly, "wind_speed_10m", index, { min: 0 }),
    })),
    daily: daily.time.slice(0, 7).map((date, index) => ({
      date,
      min: seriesValue(daily, "temperature_2m_min", index),
      max: seriesValue(daily, "temperature_2m_max", index),
      weatherCode: weatherCode(daily.weather_code?.[index]),
      sunrise: localDateOrNull(daily.sunrise?.[index]),
      sunset: localDateOrNull(daily.sunset?.[index]),
      precipitationProbability: seriesValue(
        daily,
        "precipitation_probability_max",
        index,
        { min: 0, max: 100 },
      ),
      windSpeed: seriesValue(daily, "wind_speed_10m_max", index, { min: 0 }),
    })),
    timezone: data.timezone,
    utcOffsetSeconds: numberOrNull(data.utc_offset_seconds),
    // Hora de recepción en el cliente, distinta de la hora del modelo meteorológico.
    updatedAt: new Date().toISOString(),
  };
}

/** Busca ciudades reales; una búsqueda vacía o de una letra no lanza peticiones. */
export async function searchCities(query, { signal } = {}) {
  const name =
    typeof query === "string" ? query.trim().replace(/\s+/g, " ") : "";
  if (name.length < 2) return [];

  try {
    const { data } = await axios.get(GEOCODING_URL, {
      params: { name, count: 8, language: "es", format: "json" },
      signal,
      timeout: TIMEOUT_MS,
    });
    if (
      !isRecord(data) ||
      data.error === true ||
      (data.results !== undefined && !Array.isArray(data.results))
    ) {
      throw new WeatherApiError(
        "La búsqueda devolvió un formato de datos no válido.",
        "INVALID_DATA",
      );
    }
    // GeoNames omite results cuando no encuentra coincidencias: no es un error.
    const cities = (data.results ?? []).map(normalizeCity).filter(Boolean);
    return [...new Map(cities.map((city) => [city.id, city])).values()];
  } catch (error) {
    throw requestError(error);
  }
}

/**
 * Solicita unidades explícitas y la zona de la ciudad. El mismo AbortSignal
 * permite que React cancele una consulta obsoleta al navegar a otra localidad.
 */
export async function getForecast(value, { signal } = {}) {
  const city = normalizeCity(value);
  if (!city)
    throw new WeatherApiError(
      "Selecciona una localidad con coordenadas válidas.",
      "INVALID_CITY",
    );

  try {
    const { data } = await axios.get(FORECAST_URL, {
      params: {
        latitude: city.latitude,
        longitude: city.longitude,
        current: CURRENT_VARIABLES.join(","),
        hourly: HOURLY_VARIABLES.join(","),
        daily: DAILY_VARIABLES.join(","),
        timezone: "auto",
        temperature_unit: "celsius",
        wind_speed_unit: "kmh",
        precipitation_unit: "mm",
        forecast_days: 7,
        forecast_hours: 72,
      },
      signal,
      timeout: TIMEOUT_MS,
    });
    return normalizeForecast(data);
  } catch (error) {
    throw requestError(error);
  }
}
