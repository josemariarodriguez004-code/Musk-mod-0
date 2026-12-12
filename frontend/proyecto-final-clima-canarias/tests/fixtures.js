// Datos controlados usados exclusivamente por las pruebas; la aplicación usa la API real.
export const TOKYO = {
  id: "1850147",
  name: "Tokio",
  country: "Japón",
  countryCode: "JP",
  admin1: "Tokio",
  latitude: 35.6895,
  longitude: 139.6917,
  timezone: "Asia/Tokyo",
};

export const MADRID = {
  id: "3117735",
  name: "Madrid",
  country: "España",
  countryCode: "ES",
  admin1: "Comunidad de Madrid",
  latitude: 40.4165,
  longitude: -3.7026,
  timezone: "Europe/Madrid",
};

export function forecastFixture(overrides = {}) {
  return {
    current: {
      time: "2026-12-12T18:00",
      temperature: 21.4,
      apparentTemperature: 20.8,
      humidity: 62,
      windSpeed: 14.5,
      windDirection: 45,
      precipitation: 0,
      weatherCode: 0,
      isDay: true,
    },
    hourly: Array.from({ length: 48 }, (_, index) => ({
      time: `2026-12-${String(12 + Math.floor(index / 24)).padStart(2, "0")}T${String(index % 24).padStart(2, "0")}:00`,
      temperature: 18 + (index % 8),
      precipitationProbability: (index % 4) * 10,
      weatherCode: index % 2 ? 2 : 0,
      windSpeed: 10 + (index % 5),
    })),
    daily: Array.from({ length: 7 }, (_, index) => ({
      date: `2026-12-${String(12 + index).padStart(2, "0")}`,
      min: 16 + (index % 3),
      max: 23 + (index % 3),
      weatherCode: index % 2 ? 2 : 0,
      sunrise: `2026-12-${String(12 + index).padStart(2, "0")}T07:30`,
      sunset: `2026-12-${String(12 + index).padStart(2, "0")}T18:00`,
      precipitationProbability: index * 5,
      windSpeed: 18,
    })),
    timezone: "Atlantic/Canary",
    utcOffsetSeconds: 0,
    updatedAt: "2026-12-12T18:00:00.000Z",
    ...overrides,
  };
}
