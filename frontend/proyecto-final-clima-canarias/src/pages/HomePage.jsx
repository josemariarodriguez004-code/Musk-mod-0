import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, MapPin, Sparkles } from "lucide-react";
import { DEFAULT_CITIES } from "../lib/cities";
import useForecast from "../hooks/useForecast";
import { usePlaces, cityPath } from "../hooks/usePlaces";
import {
  ErrorPanel,
  HourlyForecast,
  LoadingPanel,
  MetricCards,
  SunPanel,
  WeatherCard,
  WeatherHero,
} from "../components/WeatherPanels";
import { formatUpdatedAt } from "../lib/weather";

// El inicio consulta una localidad inicial real y ofrece accesos a otras islas.
// Los estados de carga y error sustituyen los datos hasta disponer de respuesta.
export default function HomePage() {
  const city = DEFAULT_CITIES[0];
  const { data, status, error, retry } = useForecast(city);
  const { history } = usePlaces();
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">
            <span /> UNA NUEVA MIRADA AL CIELO
          </p>
          <h1>
            El tiempo, a tu manera<span>.</span>
          </h1>
          <p>Descubre qué te espera fuera. Aquí y en cualquier lugar.</p>
        </div>
        <span className="date-badge">
          <MapPin size={14} /> Islas Canarias
        </span>
      </div>
      <div className="home-overview">
        <div className="hero-column">
          {status === "loading" && (
            <div className="hero-placeholder">
              <LoadingPanel />
            </div>
          )}
          {status === "error" && (
            <div className="hero-placeholder">
              <ErrorPanel error={error} retry={retry} />
            </div>
          )}
          {status === "success" && (
            <WeatherHero city={city} data={data} retry={retry} />
          )}
        </div>
        <aside className="day-note">
          <span className="note-icon">
            <Sparkles size={25} strokeWidth={1.5} />
          </span>
          <span className="section-eyebrow">DEJA QUE EL DÍA TE SORPRENDA</span>
          <h2>
            Tu próximo plan
            <br />
            empieza aquí.
          </h2>
          <p>
            Encuentra el tiempo de tu destino y sal con una cosa menos de la que
            preocuparte.
          </p>
          <Link to="/explorar">
            Abre el mapa <ArrowUpRight size={18} />
          </Link>
          <div className="note-landscape" aria-hidden="true">
            <i />
            <i />
            <span />
          </div>
        </aside>
      </div>
      {status === "success" && (
        <>
          <div className="data-caption">
            <span className="live-dot" /> Consulta real · Actualizado a las{" "}
            {formatUpdatedAt(data.updatedAt, { timeZone: data.timezone })} ·
            Hora local de la ciudad
          </div>
          <MetricCards data={data} />
        </>
      )}
      <div className="section-heading cities-heading">
        <div>
          <span className="section-eyebrow">UN POCO MÁS CERCA</span>
          <h2>El tiempo en las islas</h2>
        </div>
        <Link className="text-link" to="/explorar">
          Explora el mundo <ArrowUpRight size={16} />
        </Link>
      </div>
      <div className="city-grid home-city-grid">
        {DEFAULT_CITIES.slice(1).map((item) => (
          <WeatherCard key={item.id} city={item} />
        ))}
        <Link to="/explorar" className="explore-card">
          <span>
            <MapPin size={24} />
          </span>
          <h3>¿Y en tu próximo destino?</h3>
          <p>El mundo tiene mucho cielo por descubrir.</p>
          <strong>
            Buscar en el mapa <ArrowRight size={17} />
          </strong>
        </Link>
      </div>
      {status === "success" && (
        <div className="forecast-split">
          <HourlyForecast compact data={data} />
          <SunPanel data={data} />
        </div>
      )}
      {history.length > 0 && (
        <section className="recent-section">
          <div className="section-heading">
            <h2>Vuelve a mirar</h2>
            <span className="muted">Tus últimas 5 consultas</span>
          </div>
          <div className="recent-chips">
            {history.map((item) => (
              <Link key={item.id} to={cityPath(item)}>
                <MapPin size={14} /> {item.name} <ArrowUpRight size={14} />
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
