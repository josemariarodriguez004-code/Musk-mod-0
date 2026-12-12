import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import SearchBox from "../src/components/SearchBox";
import { PlacesProvider } from "../src/hooks/usePlaces";
import { searchCities, isRequestCanceled } from "../src/services/weatherApi";
import { MADRID, TOKYO } from "./fixtures";

jest.mock("../src/services/weatherApi", () => ({
  searchCities: jest.fn(),
  isRequestCanceled: jest.fn(),
}));

// Una respuesta lenta a una búsqueda anterior no debe cambiar la ciudad que
// está eligiendo el usuario en la búsqueda actual.
test("la última búsqueda conserva sus resultados aunque una consulta anterior termine después", async () => {
  let finishFirst;
  let firstSignal;
  searchCities.mockReset();
  isRequestCanceled.mockImplementation(
    (error) => error?.code === "ERR_CANCELED",
  );
  searchCities
    .mockImplementationOnce((query, { signal }) => {
      firstSignal = signal;
      return new Promise((resolve) => {
        finishFirst = resolve;
      });
    })
    .mockResolvedValueOnce([MADRID]);
  render(
    <BrowserRouter>
      <PlacesProvider>
        <SearchBox />
      </PlacesProvider>
    </BrowserRouter>,
  );
  const input = screen.getByRole("combobox", { name: "Buscar ciudad" });
  fireEvent.change(input, { target: { value: "Tokio" } });
  await waitFor(() => expect(searchCities).toHaveBeenCalledTimes(1));
  fireEvent.change(input, { target: { value: "Madrid" } });
  expect(
    await screen.findByRole("button", { name: /Madrid.*España/ }),
  ).toBeInTheDocument();
  expect(firstSignal.aborted).toBe(true);
  await act(async () => {
    finishFirst([TOKYO]);
  });
  expect(
    screen.getByRole("button", { name: /Madrid.*España/ }),
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: /Tokio.*Japón/ }),
  ).not.toBeInTheDocument();
});
