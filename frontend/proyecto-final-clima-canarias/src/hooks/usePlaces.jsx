import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { cityKey } from "../lib/cities";
import {
  loadFavorites,
  saveFavorites,
  loadHistory,
  saveHistory,
} from "../lib/storage";

const PlacesContext = createContext(null);
const FAVORITES_LIMIT = 12;
const HISTORY_LIMIT = 5;

// Favoritos e historial se comparten entre rutas. El estado continúa funcionando
// aunque el navegador bloquee localStorage; el aviso informa de esa limitación.
export function PlacesProvider({ children }) {
  const [favorites, setFavorites] = useState(() => loadFavorites());
  const [history, setHistory] = useState(() =>
    loadHistory().slice(0, HISTORY_LIMIT),
  );
  const [notice, setNotice] = useState("");
  const [storageWarning, setStorageWarning] = useState("");

  // Las referencias permiten callbacks estables y mantienen las escrituras fuera
  // de los actualizadores de React, que deben permanecer libres de efectos.
  const favoritesRef = useRef(favorites);
  const historyRef = useRef(history);
  const toggleFavorite = useCallback((city) => {
    const previous = favoritesRef.current;
    const existing = previous.some((item) => cityKey(item) === cityKey(city));
    if (!existing && previous.length >= FAVORITES_LIMIT) {
      setNotice(
        "Puedes guardar hasta 12 ciudades. Quita una para añadir otra.",
      );
      return;
    }
    const next = existing
      ? previous.filter((item) => cityKey(item) !== cityKey(city))
      : [...previous, city];
    favoritesRef.current = next;
    setFavorites(next);
    if (!saveFavorites(next))
      setStorageWarning(
        "No se pudieron guardar los favoritos en este navegador. Los cambios se mantienen durante esta sesión.",
      );
    setNotice(
      existing
        ? `${city.name} se ha quitado de favoritos.`
        : `${city.name} se ha guardado en favoritos.`,
    );
  }, []);

  const visit = useCallback((city) => {
    const next = [
      city,
      ...historyRef.current.filter((item) => cityKey(item) !== cityKey(city)),
    ].slice(0, HISTORY_LIMIT);
    historyRef.current = next;
    setHistory(next);
    if (!saveHistory(next))
      setStorageWarning(
        "No se pudo guardar el historial en este navegador. Puedes seguir consultando el tiempo.",
      );
  }, []);

  const value = useMemo(
    () => ({
      favorites,
      history,
      notice,
      storageWarning,
      toggleFavorite,
      visit,
      clearNotice: () => setNotice(""),
      clearStorageWarning: () => setStorageWarning(""),
      isFavorite: (city) =>
        favorites.some((item) => cityKey(item) === cityKey(city)),
    }),
    [favorites, history, notice, storageWarning, toggleFavorite, visit],
  );
  return (
    <PlacesContext.Provider value={value}>{children}</PlacesContext.Provider>
  );
}

export function usePlaces() {
  const context = useContext(PlacesContext);
  if (!context) throw new Error("usePlaces necesita PlacesProvider.");
  return context;
}

// Las coordenadas y el nombre viajan en la URL para conservar el detalle al
// recargar o compartir una dirección, sin depender de un estado de navegación.
export function cityPath(city) {
  const params = new URLSearchParams({
    lat: String(city.latitude),
    lon: String(city.longitude),
    nombre: city.name,
    pais: city.country || "",
    zona: city.timezone || "",
  });
  return `/ciudad/${encodeURIComponent(city.id || cityKey(city))}?${params}`;
}
