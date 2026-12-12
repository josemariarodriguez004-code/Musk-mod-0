import { useEffect, useMemo } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, MapPin } from "lucide-react";
import { DEFAULT_CITIES, normalizeCity } from "../lib/cities";
import { usePlaces } from "../hooks/usePlaces";
import useForecast from "../hooks/useForecast";
import {
  DailyForecast,
  ErrorPanel,
  HourlyForecast,
  LoadingPanel,
  MetricCards,
  SunPanel,
  WeatherHero,
} from "../components/WeatherPanels";
import { formatUpdatedAt } from "../lib/weather";

function CityWeather({ city }) {
  const { data, status, error, retry } = useForecast(city);
  const { visit } = usePlaces();
  useEffect(() => {
    visit(city);
  }, [city.id, visit]);
  return (
    <>
      <Link className="back-link" to="/">
        <ArrowLeft size={16} /> Volver al inicio
      </Link>
      <div className="page-heading detail-heading">
        <div>
          <p className="eyebrow">
            <span /> CADA DESTINO TIENE SU CIELO
          </p>
          <h1>{city.name}</h1>
          <p>
            <MapPin size={14} />{" "}
            {[city.admin1, city.country].filter(Boolean).join(", ") ||
              `${city.latitude.toFixed(3)}°, ${city.longitude.toFixed(3)}°`}
          </p>
        </div>
        <span className="date-badge">Previsión detallada</span>
      </div>
      {status === "loading" && <LoadingPanel />}
      {status === "error" && <ErrorPanel error={error} retry={retry} />}
      {status === "success" && (
        <>
          <WeatherHero detail city={city} data={data} retry={retry} />
          <div className="data-caption">
            <span className="live-dot" /> Actualizado a las{" "}
            {formatUpdatedAt(data.updatedAt, { timeZone: data.timezone })} ·
            Horarios de {data.timezone || "la ubicación"}
          </div>
          <MetricCards data={data} />
          <HourlyForecast data={data} />
          <div className="forecast-split daily-split">
            <DailyForecast data={data} />
            <SunPanel data={data} />
          </div>
          <p className="page-footnote">
            Las previsiones son estimaciones meteorológicas y pueden cambiar.
            Fuente: Open-Meteo.
          </p>
        </>
      )}
    </>
  );
}

// Recupera coordenadas validadas desde la URL, o una ciudad inicial conocida.
// Una dirección incompleta ofrece una salida útil en lugar de consultar (0,0).
export default function CityPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const serialized = params.toString();
  const city = useMemo(() => {
    const query = new URLSearchParams(serialized);
    if (query.has("lat") || query.has("lon"))
      return normalizeCity({
        id,
        latitude: query.get("lat"),
        longitude: query.get("lon"),
        name: query.get("nombre"),
        country: query.get("pais"),
        timezone: query.get("zona"),
      });
    return DEFAULT_CITIES.find((item) => item.id === id) || null;
  }, [id, serialized]);
  if (!city)
    return (
      <section className="empty-state">
        <MapPin size={42} />
        <h1>No encontramos esta ubicación</h1>
        <p>
          El enlace no contiene coordenadas válidas. Busca de nuevo la ciudad
          para ver su previsión.
        </p>
        <Link className="button button-primary" to="/">
          Ir al inicio
        </Link>
      </section>
    );
  return (
    <CityWeather
      key={`${city.id}:${city.latitude}:${city.longitude}`}
      city={city}
    />
  );
}
