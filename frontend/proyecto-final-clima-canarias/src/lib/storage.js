import { cityKey, normalizeCity } from "./cities.js";

/** Las claves incluyen versión para poder cambiar el formato sin mezclar datos. */
export const STORAGE_KEYS = Object.freeze({
  favorites: "clima-canarias:favorites:v1",
  history: "clima-canarias:history:v1",
  preferences: "clima-canarias:preferences:v1",
});

function readJSON(key, fallback) {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    // Modo privado, cuotas, extensiones y JSON dañado no deben romper la aplicación.
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    const storage = globalThis.localStorage;
    if (!storage) return false;
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    // El booleano permite avisar de que el cambio sólo durará en esta sesión.
    return false;
  }
}

function normalizeCities(values, limit) {
  if (!Array.isArray(values)) return [];
  const seen = new Set();
  const result = [];
  for (const value of values) {
    const city = normalizeCity(value);
    if (!city || seen.has(cityKey(city))) continue;
    seen.add(cityKey(city));
    result.push(city);
    if (result.length >= limit) break;
  }
  return result;
}

/** Al leer también validamos: localStorage puede contener datos antiguos o editados. */
export function loadFavorites() {
  return normalizeCities(readJSON(STORAGE_KEYS.favorites, []), 12);
}

export function saveFavorites(cities) {
  return writeJSON(STORAGE_KEYS.favorites, normalizeCities(cities, 12));
}

export function loadHistory() {
  return normalizeCities(readJSON(STORAGE_KEYS.history, []), 6);
}

export function saveHistory(cities) {
  return writeJSON(STORAGE_KEYS.history, normalizeCities(cities, 6));
}

/** La última ciudad consultada va primero y no aparece dos veces en el historial. */
export function addToHistory(value, limit = 6) {
  const city = normalizeCity(value);
  const history = loadHistory();
  if (!city) return history;
  const safeLimit =
    Number.isInteger(limit) && limit > 0 ? Math.min(limit, 6) : 6;
  const next = normalizeCities([city, ...history], safeLimit);
  saveHistory(next);
  return next;
}

export function loadPreferences() {
  const value = readJSON(STORAGE_KEYS.preferences, {});
  return value && typeof value === "object" && !Array.isArray(value)
    ? value
    : {};
}

export function savePreferences(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  return writeJSON(STORAGE_KEYS.preferences, value);
}
