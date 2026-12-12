import { act, renderHook, waitFor } from "@testing-library/react";
import useForecast from "../src/hooks/useForecast";
import { getForecast, isRequestCanceled } from "../src/services/weatherApi";
import { forecastFixture, TOKYO } from "./fixtures";

jest.mock("../src/services/weatherApi", () => ({
  getForecast: jest.fn(),
  isRequestCanceled: jest.fn(),
}));

beforeEach(() => {
  getForecast.mockReset();
  isRequestCanceled.mockImplementation(
    (error) => error?.code === "ERR_CANCELED",
  );
});

// El hook gobierna la carga de las tarjetas y del detalle: se prueban sus
// transiciones observables y las carreras que pueden ocurrir al navegar rápido.
describe("Carga de una ciudad", () => {
  test("permite recuperar el pronóstico al reintentar después de un error de red", async () => {
    const city = { ...TOKYO, latitude: 10, longitude: 20 };
    const data = forecastFixture();
    getForecast
      .mockRejectedValueOnce(new Error("Network Error"))
      .mockResolvedValueOnce(data);
    const { result } = renderHook(() => useForecast(city));
    await waitFor(() => expect(result.current.status).toBe("error"));
    expect(result.current.error).toMatch(/conexión/);
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.status).toBe("success"));
    expect(result.current.data).toBe(data);
    expect(result.current.error).toBe("");
  });

  test("al cambiar de ciudad cancela la consulta anterior y descarta su respuesta tardía", async () => {
    const first = { ...TOKYO, latitude: 11, longitude: 21 };
    const second = {
      ...TOKYO,
      id: "segunda",
      name: "Segunda ciudad",
      latitude: 12,
      longitude: 22,
    };
    let completeFirst;
    let firstSignal;
    const firstData = forecastFixture({ timezone: "Asia/Tokyo" });
    const secondData = forecastFixture({ timezone: "Europe/Madrid" });
    getForecast
      .mockImplementationOnce((city, { signal }) => {
        firstSignal = signal;
        return new Promise((resolve) => {
          completeFirst = resolve;
        });
      })
      .mockResolvedValueOnce(secondData);
    const { result, rerender } = renderHook(({ city }) => useForecast(city), {
      initialProps: { city: first },
    });
    rerender({ city: second });
    await waitFor(() => expect(result.current.data).toBe(secondData));
    expect(firstSignal.aborted).toBe(true);
    await act(async () => {
      completeFirst(firstData);
    });
    expect(result.current.data).toBe(secondData);
    expect(result.current.status).toBe("success");
  });

  test("desmontar una vista cancela la solicitud pendiente", () => {
    let signal;
    getForecast.mockImplementation((city, options) => {
      signal = options.signal;
      return new Promise(() => {});
    });
    const { unmount } = renderHook(() =>
      useForecast({ ...TOKYO, latitude: 13, longitude: 23 }),
    );
    expect(signal.aborted).toBe(false);
    unmount();
    expect(signal.aborted).toBe(true);
  });
});
