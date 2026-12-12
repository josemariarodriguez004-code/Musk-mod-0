import { useEffect, useId, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Search,
  MapPin,
  ArrowUpRight,
  Clock3,
  LoaderCircle,
  X,
} from "lucide-react";
import { searchCities, isRequestCanceled } from "../services/weatherApi";
import { cityKey } from "../lib/cities";
import { usePlaces, cityPath } from "../hooks/usePlaces";

export default function SearchBox() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState("idle");
  const [open, setOpen] = useState(false);
  const [revision, setRevision] = useState(0);
  const id = useId();
  const container = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { history, visit } = usePlaces();

  useEffect(() => {
    setOpen(false);
    setQuery("");
  }, [location.pathname, location.search]);
  useEffect(() => {
    function closeOutside(event) {
      if (!container.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  // Esperar un instante mientras se escribe reduce consultas. Cancelar las
  // anteriores impide que una búsqueda lenta sustituya los resultados actuales.
  useEffect(() => {
    const text = query.trim();
    if (text.length < 2) {
      setResults([]);
      setStatus("idle");
      return;
    }
    const controller = new AbortController();
    let active = true;
    setStatus("loading");
    const timer = setTimeout(() => {
      searchCities(text, { signal: controller.signal })
        .then((cities) => {
          if (active) {
            setResults(cities.slice(0, 6));
            setStatus("success");
          }
        })
        .catch((error) => {
          if (active && !isRequestCanceled(error)) {
            setResults([]);
            setStatus("error");
          }
        });
    }, 350);
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, revision]);

  function select(city) {
    visit(city);
    setOpen(false);
    navigate(cityPath(city));
  }
  const recent = query.trim().length < 2;
  const items = recent ? history : results;

  return (
    <div className="search-box" ref={container}>
      <form
        className={`search-input-wrap ${open ? "search-active" : ""}`}
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          setOpen(true);
          if ((recent || status === "success") && items[0]) select(items[0]);
        }}
      >
        <Search size={19} aria-hidden="true" />
        <input
          role="combobox"
          aria-label="Buscar ciudad"
          aria-expanded={open}
          aria-controls={`${id}-suggestions`}
          aria-autocomplete="list"
          autoComplete="off"
          placeholder="Busca una ciudad…"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") setOpen(false);
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setOpen(true);
              container.current
                ?.querySelector(".search-results button")
                ?.focus();
            }
          }}
        />
        {query ? (
          <button
            type="button"
            className="icon-button search-clear"
            aria-label="Borrar búsqueda"
            onClick={() => {
              setQuery("");
              setOpen(true);
            }}
          >
            <X size={16} />
          </button>
        ) : (
          <span className="search-shortcut" aria-hidden="true">
            ⌕
          </span>
        )}
      </form>
      {open && (
        <div className="search-popover" id={`${id}-suggestions`}>
          <p className="popover-label">
            {recent ? "ÚLTIMAS CONSULTAS" : "ENCUENTRA TU CIUDAD"}
          </p>
          {!recent && status === "loading" && (
            <p className="search-message" role="status">
              <LoaderCircle size={16} className="spin" /> Buscando ciudades…
            </p>
          )}
          {!recent && status === "error" && (
            <div className="search-error" role="alert">
              <p className="search-message">
                No se pudo buscar. Comprueba tu conexión.
              </p>
              <button
                type="button"
                className="button button-secondary"
                onClick={() => setRevision((value) => value + 1)}
              >
                Reintentar búsqueda
              </button>
            </div>
          )}
          {items.length > 0 && (recent || status === "success") && (
            <ul
              className="search-results"
              onKeyDown={(event) => {
                const buttons = [
                  ...container.current.querySelectorAll(
                    ".search-results button",
                  ),
                ];
                const index = buttons.indexOf(document.activeElement);
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                  event.preventDefault();
                  buttons[
                    (index +
                      (event.key === "ArrowDown" ? 1 : -1) +
                      buttons.length) %
                      buttons.length
                  ]?.focus();
                }
                if (event.key === "Escape") {
                  setOpen(false);
                  container.current.querySelector("input")?.focus();
                }
              }}
            >
              {items.map((city) => (
                <li key={cityKey(city)}>
                  <button type="button" onClick={() => select(city)}>
                    <span className="result-icon">
                      {recent ? <Clock3 size={17} /> : <MapPin size={17} />}
                    </span>
                    <span>
                      <strong>{city.name}</strong>
                      <small>
                        {[city.admin1, city.country].filter(Boolean).join(", ")}
                      </small>
                    </span>
                    <ArrowUpRight size={17} className="result-arrow" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {!recent && status === "success" && !items.length && (
            <p className="search-message">
              No encontramos esa ciudad. Prueba otro nombre.
            </p>
          )}
          {recent && !items.length && (
            <p className="search-message">
              Escribe al menos dos letras para buscar una ciudad de cualquier
              lugar del mundo.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
