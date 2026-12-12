/**
 * Metadatos de localidades obtenidos del geocodificador de Open-Meteo/GeoNames.
 * Son ubicaciones iniciales; el tiempo de cada una siempre se consulta a la API.
 */
export const DEFAULT_CITIES = Object.freeze([
  Object.freeze({
    id: "2512186",
    name: "Puerto del Rosario",
    country: "España",
    countryCode: "ES",
    latitude: 28.50038,
    longitude: -13.86272,
    timezone: "Atlantic/Canary",
    admin1: "Comunidad Autónoma de Canarias",
  }),
  Object.freeze({
    id: "2511174",
    name: "Santa Cruz de Tenerife",
    country: "España",
    countryCode: "ES",
    latitude: 28.46824,
    longitude: -16.25462,
    timezone: "Atlantic/Canary",
    admin1: "Comunidad Autónoma de Canarias",
  }),
  Object.freeze({
    id: "2515270",
    name: "Las Palmas de Gran Canaria",
    country: "España",
    countryCode: "ES",
    latitude: 28.10178,
    longitude: -15.41573,
    timezone: "Atlantic/Canary",
    admin1: "Comunidad Autónoma de Canarias",
  }),
]);

const text = (value) => (typeof value === "string" ? value.trim() : "");

function coordinate(value, min, max) {
  // Los parámetros de una URL son cadenas; null y las cadenas vacías no son cero.
  if (
    value === null ||
    value === undefined ||
    value === "" ||
    typeof value === "boolean"
  )
    return null;
  if (typeof value !== "number" && typeof value !== "string") return null;
  if (typeof value === "string" && !value.trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= min && parsed <= max
    ? parsed
    : null;
}

/**
 * Unifica resultados de búsqueda, favoritos guardados y puntos elegidos en el
 * mapa. Conserva el ID de GeoNames; sin él utiliza las coordenadas del punto.
 */
export function normalizeCity(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const latitude = coordinate(value.latitude ?? value.lat, -90, 90);
  const longitude = coordinate(
    value.longitude ?? value.lon ?? value.lng,
    -180,
    180,
  );
  if (latitude === null || longitude === null) return null;

  const suppliedId =
    typeof value.id === "number" && Number.isInteger(value.id) && value.id > 0
      ? String(value.id)
      : text(value.id);
  const id =
    suppliedId || `point:${latitude.toFixed(5)}:${longitude.toFixed(5)}`;

  return {
    id,
    name: text(value.name) || "Punto del mapa",
    country: text(value.country),
    countryCode: text(value.countryCode ?? value.country_code).toUpperCase(),
    latitude,
    longitude,
    // No se inventa una zona para un punto del mapa: forecast la resolverá con auto.
    timezone: text(value.timezone) || null,
    admin1: text(value.admin1),
  };
}

export function cityKey(city) {
  return normalizeCity(city)?.id ?? "";
}

export function cityLabel(city) {
  const normalized = normalizeCity(city);
  if (!normalized) return "Localidad sin datos";
  return [normalized.name, normalized.country || normalized.countryCode]
    .filter(Boolean)
    .join(", ");
}
