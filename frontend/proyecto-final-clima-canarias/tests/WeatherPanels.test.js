import { render, screen } from "@testing-library/react";
import { HourlyForecast } from "../src/components/WeatherPanels";
import { forecastFixture } from "./fixtures";

function hourlyFixture(overrides = {}) {
  const times = [
    "2026-12-12T06:00",
    "2026-12-12T08:00",
    "2026-12-12T19:00",
    "2026-12-12T23:00",
    "2026-12-13T06:00",
  ];
  return forecastFixture({
    current: { time: "2026-12-12T00:00" },
    hourly: times.map((time) => ({
      time,
      temperature: 20,
      precipitationProbability: 0,
      weatherCode: time.endsWith("23:00") ? 2 : 0,
    })),
    daily: [
      {
        date: "2026-12-12",
        sunrise: "2026-12-12T07:30",
        sunset: "2026-12-12T18:00",
      },
      {
        date: "2026-12-13",
        sunrise: "2026-12-13T05:30",
        sunset: "2026-12-13T21:00",
      },
    ],
    ...overrides,
  });
}

// La fase de cada hora depende de los horarios solares de su propia fecha,
// no de la hora actual, de la zona del navegador ni de un horario fijo.
describe("Pronóstico por horas", () => {
  test("presenta iconos y descripciones de día y noche según el amanecer y atardecer locales", () => {
    render(<HourlyForecast data={hourlyFixture()} />);
    expect(
      screen
        .getAllByRole("button", { name: /06:00.*de noche/ })[0]
        .querySelector(".weather-icon"),
    ).toHaveClass("lucide-moon");
    expect(
      screen
        .getByRole("button", { name: /08:00.*de día/ })
        .querySelector(".weather-icon"),
    ).toHaveClass("lucide-sun");
    expect(
      screen
        .getByRole("button", { name: /19:00.*de noche/ })
        .querySelector(".weather-icon"),
    ).toHaveClass("lucide-moon");
    expect(
      screen
        .getByRole("button", { name: /23:00.*de noche/ })
        .querySelector(".weather-icon"),
    ).toHaveClass("lucide-cloud-moon");
    expect(
      screen
        .getByRole("button", { name: /06:00.*de día/ })
        .querySelector(".weather-icon"),
    ).toHaveClass("lucide-sun");
  });

  test("sin horarios solares informa de fase desconocida y evita mostrar un sol o una luna supuestos", () => {
    const data = hourlyFixture({ daily: [] });
    render(<HourlyForecast data={data} />);
    const hours = screen.getAllByRole("button", {
      name: /ciclo día\/noche no disponible/,
    });
    expect(hours).toHaveLength(5);
    hours.forEach((hour) => {
      expect(hour.querySelector(".weather-icon")).toHaveClass(
        "lucide-circle-help",
      );
      expect(
        hour.querySelector(
          ".lucide-sun, .lucide-moon, .lucide-cloud-sun, .lucide-cloud-moon",
        ),
      ).toBeNull();
    });
  });

  test("un dato horario ausente se puede consultar sin dibujar una caída falsa en la curva", () => {
    const data = hourlyFixture();
    data.hourly[1].temperature = null;
    render(<HourlyForecast data={data} />);
    expect(
      screen.queryByRole("img", {
        name: "Evolución prevista de la temperatura por horas",
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/No hay datos suficientes para dibujar la evolución/),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /08:00.*—/ }),
    ).toBeInTheDocument();
  });
});
