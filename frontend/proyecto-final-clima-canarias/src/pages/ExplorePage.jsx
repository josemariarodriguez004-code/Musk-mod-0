import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Compass,
  MapPin,
  MousePointer2,
  Wind,
} from "lucide-react";
import { DEFAULT_CITIES, normalizeCity } from "../lib/cities";
import { formatTemperature, formatWind, getWeatherInfo } from "../lib/weather";
import { cityPath, usePlaces } from "../hooks/usePlaces";
import useForecast from "../hooks/useForecast";
import MapView from "../components/MapView";
import WeatherIcon from "../components/WeatherIcon";
import {
  ErrorPanel,
  FavoriteButton,
  LoadingPanel,
} from "../components/WeatherPanels";

function SelectedPlace({ city }) {
  const { data, status, error, retry } = useForecast(city);
  return (
    <aside className="map-selection panel">
      <div className="map-selection-heading">
        <span className="section-eyebrow">EL MUNDO A UN CLIC</span>
        <FavoriteButton city={city} />
      </div>
      <MapPin className="map-pin-icon" size={22} />
      <h2>{city.name}</h2>
      <p className="muted">
        {city.country ||
          `${city.latitude.toFixed(3)}°, ${city.longitude.toFixed(3)}°`}
      </p>
      {status === "loading" && <LoadingPanel compact />}
      {status === "error" && <ErrorPanel compact error={error} retry={retry} />}
      {status === "success" && (
        <>
          <div className="map-current">
            <strong>
              {formatTemperature(data.current.temperature, { unit: false })}
            </strong>
            <WeatherIcon
              code={data.current.weatherCode}
              isDay={data.current.isDay}
              size={65}
            />
          </div>
          <p>
            {getWeatherInfo(data.current.weatherCode, data.current.isDay).label}
          </p>
          <p className="map-wind">
            <Wind size={16} /> {formatWind(data.current.windSpeed)}
          </p>
          <Link className="button button-primary" to={cityPath(city)}>
            Ver previsión completa <ArrowUpRight size={17} />
          </Link>
        </>
      )}
      <p className="map-accuracy-note">
        El mapa consulta el punto seleccionado. La cuadrícula del modelo
        meteorológico puede aproximar sus coordenadas.
      </p>
    </aside>
  );
}

// El mapa y la selección se coordinan desde el padre. La búsqueda global permite
// localizar ciudades por nombre; el mapa permite consultar cualquier coordenada.
export default function ExplorePage() {
  const [selected, setSelected] = useState(DEFAULT_CITIES[0]);
  const { favorites, visit } = usePlaces();
  const cities = useMemo(
    () => [
      ...new Map(
        [...DEFAULT_CITIES, ...favorites].map((city) => [city.id, city]),
      ).values(),
    ],
    [favorites],
  );
  const selectPlace = useCallback(
    (point) => {
      const city = normalizeCity({
        ...point,
        name: point.name || "Ubicación seleccionada",
      });
      if (city) {
        setSelected(city);
        visit(city);
      }
    },
    [visit],
  );
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">
            <span /> LA CURIOSIDAD NO TIENE FRONTERAS
          </p>
          <h1>
            Mucho mundo por descubrir<span>.</span>
          </h1>
          <p>Busca una ciudad arriba o elige un punto del mapa.</p>
        </div>
        <span className="date-badge">
          <Compass size={15} /> Explorar
        </span>
      </div>
      <div className="map-toolbar">
        <span>
          <MousePointer2 size={16} /> Haz clic en el mapa para consultar el
          tiempo
        </span>
        <span>Amplía con los controles + / −</span>
      </div>
      <div className="explore-layout">
        <div className="map-frame">
          <MapView selected={selected} cities={cities} onSelect={selectPlace} />
          <div className="map-caption">
            <span className="live-dot" /> Un cielo distinto en cada punto
          </div>
        </div>
        <SelectedPlace
          key={`${selected.latitude}:${selected.longitude}`}
          city={selected}
        />
      </div>
      <section className="explore-quick">
        <div className="section-heading">
          <h2>Un salto entre islas</h2>
          <span className="muted">Selecciona una localidad</span>
        </div>
        <div className="recent-chips">
          {DEFAULT_CITIES.map((city) => (
            <button
              key={city.id}
              type="button"
              className={city.id === selected.id ? "is-selected" : ""}
              onClick={() => selectPlace(city)}
            >
              <MapPin size={15} />
              {city.name}
              <ArrowUpRight size={15} />
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
