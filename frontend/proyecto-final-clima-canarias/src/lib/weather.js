/**
 * Traducción de los códigos WMO utilizados por Open-Meteo.
 * Los nombres de icono son datos: la interfaz decide cómo dibujarlos.
 * Referencia: https://open-meteo.com/en/docs#weathervariables
 */
const WEATHER_CODES = {
  0: { label: "Despejado", icon: "sun", tone: "clear" },
  1: { label: "Mayormente despejado", icon: "sun-cloud", tone: "clear" },
  2: { label: "Parcialmente nuboso", icon: "sun-cloud", tone: "cloudy" },
  3: { label: "Cubierto", icon: "cloud", tone: "cloudy" },
  45: { label: "Niebla", icon: "fog", tone: "cloudy" },
  48: { label: "Niebla con escarcha", icon: "fog", tone: "cloudy" },
  51: { label: "Llovizna ligera", icon: "drizzle", tone: "rain" },
  53: { label: "Llovizna moderada", icon: "drizzle", tone: "rain" },
  55: { label: "Llovizna intensa", icon: "drizzle", tone: "rain" },
  56: { label: "Llovizna helada ligera", icon: "drizzle", tone: "rain" },
  57: { label: "Llovizna helada intensa", icon: "drizzle", tone: "rain" },
  61: { label: "Lluvia ligera", icon: "rain", tone: "rain" },
  63: { label: "Lluvia moderada", icon: "rain", tone: "rain" },
  65: { label: "Lluvia intensa", icon: "rain", tone: "rain" },
  66: { label: "Lluvia helada ligera", icon: "rain", tone: "rain" },
  67: { label: "Lluvia helada intensa", icon: "rain", tone: "rain" },
  71: { label: "Nevada ligera", icon: "snow", tone: "snow" },
  73: { label: "Nevada moderada", icon: "snow", tone: "snow" },
  75: { label: "Nevada intensa", icon: "snow", tone: "snow" },
  77: { label: "Granos de nieve", icon: "snow", tone: "snow" },
  80: { label: "Chubascos ligeros", icon: "rain", tone: "rain" },
  81: { label: "Chubascos moderados", icon: "rain", tone: "rain" },
  82: { label: "Chubascos fuertes", icon: "rain", tone: "rain" },
  85: { label: "Chubascos de nieve ligeros", icon: "snow", tone: "snow" },
  86: { label: "Chubascos de nieve intensos", icon: "snow", tone: "snow" },
  95: { label: "Tormenta", icon: "storm", tone: "storm" },
  96: { label: "Tormenta con granizo ligero", icon: "storm", tone: "storm" },
  99: { label: "Tormenta con granizo fuerte", icon: "storm", tone: "storm" },
};

const UNKNOWN_WEATHER = {
  label: "Sin datos",
  icon: "unknown",
  tone: "neutral",
};
const isNumber = (value) => typeof value === "number" && Number.isFinite(value);

/** Un código desconocido no se presenta como si hiciera buen tiempo. */
export function getWeatherInfo(code, isDay = true) {
  const info = Number.isInteger(code) ? WEATHER_CODES[code] : null;
  if (!info) return { ...UNKNOWN_WEATHER };
  if (code === 0 && isDay === false)
    return { ...info, label: "Noche despejada", icon: "moon" };
  return { ...info };
}

/** Los guiones distinguen un dato ausente de un valor real de cero grados. */
export function formatTemperature(value, { unit = true } = {}) {
  if (!isNumber(value)) return "—";
  const rounded = Math.round(value);
  return `${Object.is(rounded, -0) ? 0 : rounded}${unit ? " °C" : "°"}`;
}

export function formatWind(value) {
  if (!isNumber(value) || value < 0) return "—";
  return `${new Intl.NumberFormat("es-ES", { maximumFractionDigits: 1 }).format(value)} km/h`;
}

export function formatPercent(value) {
  return isNumber(value) && value >= 0 && value <= 100
    ? `${Math.round(value)} %`
    : "—";
}

/**
 * Open-Meteo devuelve fechas sin desfase cuando timezone=auto: ya expresan la
 * hora local de la ciudad. Creamos una fecha auxiliar UTC con esos mismos
 * números; así Intl no los vuelve a convertir a la zona horaria del navegador.
 */
function parseCityDate(value) {
  if (typeof value !== "string") return null;
  const match =
    /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(value);
  if (!match) return null;
  const [, year, month, day, hour = "0", minute = "0", second = "0"] = match;
  const parts = [year, month, day, hour, minute, second].map(Number);
  const date = new Date(
    Date.UTC(parts[0], parts[1] - 1, parts[2], parts[3], parts[4], parts[5]),
  );
  if (
    date.getUTCFullYear() !== parts[0] ||
    date.getUTCMonth() !== parts[1] - 1 ||
    date.getUTCDate() !== parts[2] ||
    date.getUTCHours() !== parts[3] ||
    date.getUTCMinutes() !== parts[4] ||
    date.getUTCSeconds() !== parts[5]
  )
    return null;
  return date;
}

export function formatCityDate(value, options = {}) {
  const date = parseCityDate(value);
  if (!date) return "—";
  // La interfaz puede pedir sólo el día de la semana o sólo la fecha corta.
  const selected = Object.keys(options).length
    ? options
    : { weekday: true, day: true, month: true };
  const weekday =
    selected.weekday === true ? "short" : selected.weekday || undefined;
  const day = selected.day === true ? "numeric" : selected.day || undefined;
  const month = selected.month === true ? "short" : selected.month || undefined;
  return new Intl.DateTimeFormat("es-ES", {
    timeZone: "UTC",
    weekday,
    day,
    month,
  }).format(date);
}

export function formatCityTime(value) {
  const date = parseCityDate(value);
  if (!date || !value.includes("T")) return "—";
  return new Intl.DateTimeFormat("es-ES", {
    timeZone: "UTC",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

/** updatedAt sí es un instante UTC del cliente; se muestra en la zona indicada. */
export function formatUpdatedAt(value, { timeZone = "Atlantic/Canary" } = {}) {
  if (typeof value !== "string" || !/(Z|[+-]\d{2}:\d{2})$/.test(value))
    return "—";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "—";
  try {
    return new Intl.DateTimeFormat("es-ES", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(date);
  } catch {
    return "—";
  }
}
