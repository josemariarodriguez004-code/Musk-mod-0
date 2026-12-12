import {
  addToHistory,
  loadFavorites,
  loadHistory,
  saveFavorites,
} from "../src/lib/storage";
import { MADRID, TOKYO } from "./fixtures";

// Se prueban las operaciones públicas y los datos recuperados después de guardar.
describe("Persistencia de ciudades en el navegador", () => {
  test("recupera favoritos completos y evita duplicar una ciudad", () => {
    expect(saveFavorites([TOKYO, MADRID, TOKYO])).toBe(true);
    const favorites = loadFavorites();

    expect(favorites).toHaveLength(2);
    expect(favorites).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: "Tokio",
          latitude: 35.6895,
          longitude: 139.6917,
          timezone: "Asia/Tokyo",
        }),
        expect.objectContaining({
          name: "Madrid",
          latitude: 40.4165,
          longitude: -3.7026,
        }),
      ]),
    );
  });

  test("una búsqueda repetida pasa al principio del historial sin duplicarse", () => {
    addToHistory(TOKYO);
    addToHistory(MADRID);
    addToHistory(TOKYO);

    expect(loadHistory()).toHaveLength(2);
    expect(loadHistory()[0]).toMatchObject({
      name: "Tokio",
      latitude: 35.6895,
    });
    addToHistory(MADRID, 1);
    expect(loadHistory()).toHaveLength(1);
    expect(loadHistory()[0]).toMatchObject({ name: "Madrid" });
  });

  test("un JSON guardado dañado no impide abrir la aplicación", () => {
    saveFavorites([TOKYO]);
    const key = localStorage.key(0);
    localStorage.setItem(key, "{dato roto");

    expect(() => loadFavorites()).not.toThrow();
    expect(loadFavorites()).toEqual([]);
  });

  test("informa del fallo al guardar y mantiene lecturas utilizables si el navegador bloquea el almacenamiento", () => {
    jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Almacenamiento bloqueado", "QuotaExceededError");
    });

    expect(saveFavorites([TOKYO])).toBe(false);
    expect(loadFavorites()).toEqual([]);
  });
});
