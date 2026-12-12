import {
  formatCityDate,
  formatCityTime,
  formatPercent,
  formatTemperature,
  formatUpdatedAt,
  getWeatherInfo,
} from "../src/lib/weather";

// La API entrega horas locales sin desfase. No deben convertirse otra vez
// a la zona del navegador, especialmente al consultar ciudades de otro país.
describe("Presentación del pronóstico", () => {
  test("conserva el día y la hora local de la ciudad a ambos lados de medianoche", () => {
    expect(formatCityTime("2026-12-13T00:15")).toBe("00:15");
    expect(formatCityTime("2026-12-12T23:45")).toBe("23:45");
    expect(formatCityDate("2026-12-13T00:15")).toMatch(/13/);
    expect(formatCityDate("2026-12-12T23:45")).toMatch(/12/);
  });

  test("muestra la actualización del mismo instante en la zona solicitada", () => {
    const instant = "2026-12-12T18:00:00.000Z";
    expect(formatUpdatedAt(instant, { timeZone: "Atlantic/Canary" })).toBe(
      "18:00",
    );
    expect(formatUpdatedAt(instant, { timeZone: "Asia/Tokyo" })).toBe("03:00");
  });

  test("un dato ausente se diferencia de cero grados o cero probabilidad", () => {
    expect(formatTemperature(null)).toBe("—");
    expect(formatTemperature(0)).toBe("0 °C");
    expect(formatTemperature(-0.2)).toBe("0 °C");
    expect(formatPercent(null)).toBe("—");
    expect(formatPercent(0)).toBe("0 %");
  });

  test("fechas imposibles y zonas desconocidas no producen una hora inventada", () => {
    expect(formatCityDate("2026-02-30")).toBe("—");
    expect(formatCityTime("2026-12-12")).toBe("—");
    expect(formatCityTime("2026-12-12T25:00")).toBe("—");
    expect(
      formatUpdatedAt("2026-12-12T18:00:00Z", { timeZone: "Zona/Inexistente" }),
    ).toBe("—");
  });

  test("distingue la noche despejada y un código meteorológico desconocido", () => {
    expect(getWeatherInfo(0, false)).toMatchObject({
      label: "Noche despejada",
      icon: "moon",
    });
    expect(getWeatherInfo(95)).toMatchObject({
      label: "Tormenta",
      icon: "storm",
    });
    expect(getWeatherInfo(null)).toMatchObject({
      label: "Sin datos",
      icon: "unknown",
    });
  });
});
