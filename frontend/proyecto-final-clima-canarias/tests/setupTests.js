import "@testing-library/jest-dom";
import { TextDecoder, TextEncoder } from "node:util";

// El entorno DOM de Jest utiliza los codificadores de Node al cargar el router.
Object.assign(globalThis, { TextDecoder, TextEncoder });

// JSDOM no desplaza una ventana visual; el router sí solicita volver arriba.
Object.defineProperty(window, "scrollTo", { writable: true, value: jest.fn() });

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState({}, "", "/");
});

afterEach(() => {
  jest.restoreAllMocks();
});
