import { Link } from "react-router-dom";
import { ArrowRight, Heart } from "lucide-react";
import { usePlaces } from "../hooks/usePlaces";
import { WeatherCard } from "../components/WeatherPanels";

// Los favoritos proceden del contexto compartido y sobreviven a la recarga
// cuando localStorage está disponible; cada tarjeta consulta su clima actual.
export default function FavoritesPage() {
  const { favorites } = usePlaces();
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">
            <span /> TUS LUGARES, SIEMPRE CERCA
          </p>
          <h1>
            Un cielo para cada lugar<span>.</span>
          </h1>
          <p>Las ciudades que te importan, reunidas en tus favoritos.</p>
        </div>
        <span className="date-badge">
          <Heart size={14} /> {favorites.length} de 12 ciudades
        </span>
      </div>
      {favorites.length ? (
        <div className="city-grid favorites-grid">
          {favorites.map((city) => (
            <WeatherCard city={city} key={city.id} />
          ))}
        </div>
      ) : (
        <section className="empty-state">
          <div className="empty-illustration">
            <Heart size={48} strokeWidth={1.25} />
            <span />
            <i />
          </div>
          <span className="section-eyebrow">HAZ ESTE ESPACIO TUYO</span>
          <h2>Aquí empiezan tus lugares favoritos</h2>
          <p>
            Busca una ciudad y pulsa el corazón para guardarla.
            <br />
            Podrás consultar hasta 12 ciudades desde esta vista.
          </p>
          <Link className="button button-primary" to="/">
            Descubrir ciudades <ArrowRight size={17} />
          </Link>
        </section>
      )}
      <p className="page-footnote">
        Los favoritos se guardan en este navegador. Puedes quitarlos pulsando de
        nuevo el corazón.
      </p>
    </>
  );
}
