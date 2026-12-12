import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "../src/App";
import {
  getForecast,
  isRequestCanceled,
  searchCities,
} from "../src/services/weatherApi";
import { loadFavorites, loadHistory } from "../src/lib/storage";
import { cityPath } from "../src/hooks/usePlaces";
import { forecastFixture, MADRID, TOKYO } from "./fixtures";

jest.mock("../src/services/weatherApi", () => ({
  getForecast: jest.fn(),
  searchCities: jest.fn(),
  isRequestCanceled: jest.fn(),
}));

// El mapa y sus teselas se verifican en navegador. Estas pruebas ejercitan las
// rutas y componentes reales, aislando únicamente la red y el render del mapa.
jest.mock("../src/components/MapView", () => ({
  __esModule: true,
  default: () => null,
}));

beforeEach(() => {
  getForecast
    .mockReset()
    .mockImplementation((city) =>
      Promise.resolve(
        forecastFixture({ timezone: city.timezone || "Atlantic/Canary" }),
      ),
    );
  searchCities.mockReset().mockResolvedValue([TOKYO]);
  isRequestCanceled.mockImplementation(
    (error) => error?.code === "ERR_CANCELED",
  );
});

describe("Flujos de consulta y favoritos", () => {
  test("buscar y elegir una ciudad abre su detalle, presenta el pronóstico y conserva el historial", async () => {
    render(<App />);
    expect(
      screen.getByRole("heading", { level: 1, name: /El tiempo, a tu manera/ }),
    ).toBeInTheDocument();
    fireEvent.change(screen.getByRole("combobox", { name: "Buscar ciudad" }), {
      target: { value: "Tokio" },
    });
    fireEvent.click(
      await screen.findByRole("button", { name: /Tokio.*Japón/ }),
    );
    expect(
      await screen.findByRole("heading", { level: 1, name: "Tokio" }),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole("heading", { name: "Los próximos 7 días" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "Tiempo actual en Tokio" }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe("/ciudad/1850147");
    expect(new URLSearchParams(window.location.search).get("lat")).toBe(
      "35.6895",
    );
    expect(loadHistory()).toEqual([
      expect.objectContaining({
        name: "Tokio",
        latitude: TOKYO.latitude,
        timezone: TOKYO.timezone,
      }),
    ]);
  });

  test("guardar una ciudad, volver a abrir la aplicación y quitarla actualiza la lista persistida", async () => {
    const firstView = render(<App />);
    fireEvent.click(
      await screen.findByRole("button", {
        name: "Guardar Puerto del Rosario en favoritos",
      }),
    );
    await waitFor(() => expect(loadFavorites()).toHaveLength(1));
    fireEvent.click(screen.getByRole("link", { name: /^Favoritos/ }));
    expect(
      await screen.findByRole("heading", {
        level: 3,
        name: "Puerto del Rosario",
      }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe("/favoritos");
    firstView.unmount();

    render(<App />);
    expect(
      await screen.findByRole("heading", {
        level: 3,
        name: "Puerto del Rosario",
      }),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", {
        name: "Quitar Puerto del Rosario de favoritos",
      }),
    );
    expect(
      await screen.findByRole("heading", {
        name: "Aquí empiezan tus lugares favoritos",
      }),
    ).toBeInTheDocument();
    expect(loadFavorites()).toEqual([]);
  });

  test("una URL de detalle directa permite reintentar un fallo de red y recuperar la previsión", async () => {
    window.history.replaceState({}, "", cityPath(MADRID));
    getForecast.mockRejectedValueOnce(new Error("Network Error"));
    render(<App />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Madrid" }),
    ).toBeInTheDocument();
    expect(await screen.findByRole("alert")).toHaveTextContent(/conexión/);
    expect(
      screen.queryByRole("region", { name: "Tiempo actual en Madrid" }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(
      await screen.findByRole("region", { name: "Tiempo actual en Madrid" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Los próximos 7 días" }),
    ).toBeInTheDocument();
    expect(getForecast).toHaveBeenLastCalledWith(
      expect.objectContaining({
        name: "Madrid",
        latitude: MADRID.latitude,
        longitude: MADRID.longitude,
      }),
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
  });

  test("un enlace de ciudad con coordenadas inválidas ofrece volver sin consultar una ubicación inventada", () => {
    window.history.replaceState(
      {},
      "",
      "/ciudad/rota?lat=texto&lon=2&nombre=Ciudad",
    );
    render(<App />);
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "No encontramos esta ubicación",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir al inicio" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(getForecast).not.toHaveBeenCalled();
  });
});
