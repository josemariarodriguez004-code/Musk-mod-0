import axios from "axios";
import {
  getForecast,
  isRequestCanceled,
  searchCities,
  WeatherApiError,
} from "../src/services/weatherApi";
import { TOKYO } from "./fixtures";

jest.mock("axios", () => ({ get: jest.fn(), isCancel: jest.fn(() => false) }));

// Respuesta mínima con el formato público de Open-Meteo. Los datos se simulan
// sólo en pruebas para comprobar respuestas, fallos y cancelaciones sin red.
function apiForecast() {
  return {
    timezone: "Asia/Tokyo",
    utc_offset_seconds: 32400,
    current: {
      time: "2026-12-13T00:15",
      temperature_2m: 8.6,
      apparent_temperature: 7.5,
      relative_humidity_2m: 64,
      wind_speed_10m: 9,
      wind_direction_10m: 32,
      precipitation: 0,
      weather_code: 0,
      is_day: 0,
    },
    hourly: {
      time: ["2026-12-13T00:00", "2026-12-13T01:00"],
      temperature_2m: [8.6, 8.1],
      precipitation_probability: [0, 10],
      weather_code: [0, 2],
      wind_speed_10m: [9, 10],
    },
    daily: {
      time: ["2026-12-13", "2026-12-14"],
      temperature_2m_min: [7, 6],
      temperature_2m_max: [14, 13],
      weather_code: [2, 61],
      sunrise: ["2026-12-13T06:42", "2026-12-14T06:43"],
      sunset: ["2026-12-13T16:27", "2026-12-14T16:27"],
      precipitation_probability_max: [10, 70],
      wind_speed_10m_max: [15, 20],
    },
  };
}

beforeEach(() => {
  axios.get.mockReset();
});

describe("Servicio meteorológico y búsqueda", () => {
  test("busca una ciudad y conserva las coordenadas y la zona necesarias para abrir su detalle", async () => {
    axios.get.mockResolvedValue({
      data: {
        results: [
          { ...TOKYO, id: 1850147, country_code: "JP" },
          { ...TOKYO, id: 1850147 },
          { name: "Resultado sin coordenadas" },
        ],
      },
    });
    const cities = await searchCities("  Tokio   ");
    expect(cities).toEqual([
      expect.objectContaining({
        id: "1850147",
        name: "Tokio",
        latitude: 35.6895,
        longitude: 139.6917,
        timezone: "Asia/Tokyo",
      }),
    ]);
    expect(axios.get).toHaveBeenCalledWith(
      expect.stringContaining("geocoding-api.open-meteo.com"),
      expect.objectContaining({
        params: expect.objectContaining({ name: "Tokio", language: "es" }),
      }),
    );
  });

  test("una consulta insuficiente y una búsqueda sin coincidencias devuelven una lista vacía", async () => {
    expect(await searchCities(" a ")).toEqual([]);
    expect(axios.get).not.toHaveBeenCalled();
    axios.get.mockResolvedValue({ data: {} });
    expect(await searchCities("ciudad inexistente")).toEqual([]);
  });

  test("recupera tiempo actual y pronóstico horario y diario sin alterar la fecha local", async () => {
    const controller = new AbortController();
    axios.get.mockResolvedValue({ data: apiForecast() });
    const forecast = await getForecast(TOKYO, { signal: controller.signal });
    expect(forecast).toMatchObject({
      timezone: "Asia/Tokyo",
      current: { time: "2026-12-13T00:15", temperature: 8.6, isDay: false },
      hourly: [
        { time: "2026-12-13T00:00", temperature: 8.6 },
        { time: "2026-12-13T01:00", temperature: 8.1 },
      ],
      daily: [
        { date: "2026-12-13", min: 7, max: 14 },
        { date: "2026-12-14", min: 6, max: 13 },
      ],
    });
    expect(axios.get).toHaveBeenCalledWith(
      expect.stringContaining("api.open-meteo.com/v1/forecast"),
      expect.objectContaining({
        signal: controller.signal,
        params: expect.objectContaining({
          latitude: TOKYO.latitude,
          longitude: TOKYO.longitude,
          timezone: "auto",
          temperature_unit: "celsius",
          forecast_days: 7,
        }),
      }),
    );
  });

  test("una magnitud ausente no se transforma en un valor meteorológico de cero", async () => {
    const data = apiForecast();
    data.current.temperature_2m = null;
    data.current.relative_humidity_2m = 400;
    data.hourly.temperature_2m = null;
    axios.get.mockResolvedValue({ data });
    const forecast = await getForecast(TOKYO);
    expect(forecast.current.temperature).toBeNull();
    expect(forecast.current.humidity).toBeNull();
    expect(forecast.hourly.every((hour) => hour.temperature === null)).toBe(
      true,
    );
    expect(forecast.current.precipitation).toBe(0);
  });

  test("rechaza una respuesta incompatible en lugar de mostrar un pronóstico falso", async () => {
    const data = apiForecast();
    data.hourly.temperature_2m = [8.6];
    axios.get.mockResolvedValue({ data });
    await expect(getForecast(TOKYO)).rejects.toMatchObject({
      name: "WeatherApiError",
      code: "INVALID_DATA",
    });
  });

  test("un fallo de red informa de un error recuperable", async () => {
    axios.get.mockRejectedValue(new Error("Network Error"));
    await expect(getForecast(TOKYO)).rejects.toBeInstanceOf(WeatherApiError);
    await expect(getForecast(TOKYO)).rejects.toMatchObject({ code: "NETWORK" });
  });

  test("conserva una cancelación para que cambiar de ciudad no genere una alerta de error", async () => {
    const canceled = Object.assign(new Error("canceled"), {
      code: "ERR_CANCELED",
    });
    axios.get.mockRejectedValue(canceled);
    await expect(getForecast(TOKYO)).rejects.toBe(canceled);
    expect(isRequestCanceled(canceled)).toBe(true);
    expect(isRequestCanceled(new Error("Network Error"))).toBe(false);
  });
});
