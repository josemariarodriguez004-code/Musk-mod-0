import { lazy, Suspense, useEffect, useState } from "react";
import {
  BrowserRouter,
  Link,
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import {
  ArrowUpRight,
  Heart,
  Home,
  Map,
  Menu,
  SunMedium,
  X,
} from "lucide-react";
import SearchBox from "./components/SearchBox";
import { PlacesProvider, usePlaces } from "./hooks/usePlaces";
import HomePage from "./pages/HomePage";
import FavoritesPage from "./pages/FavoritesPage";
import CityPage from "./pages/CityPage";
import { LoadingPanel } from "./components/WeatherPanels";

// Leaflet sólo se descarga cuando se visita Explorar: el inicio carga antes.
const ExplorePage = lazy(() => import("./pages/ExplorePage"));
import NotFoundPage from "./pages/NotFoundPage";

// El reloj representa un instante real en Canarias y se limpia al desmontar.
function LocalClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="local-clock">
      <span>HORA EN CANARIAS</span>
      <strong>
        {new Intl.DateTimeFormat("es-ES", {
          timeZone: "Atlantic/Canary",
          hour: "2-digit",
          minute: "2-digit",
          hourCycle: "h23",
        }).format(now)}
      </strong>
    </div>
  );
}

// El marco común conserva navegación y búsqueda entre vistas. React Router
// cambia el contenido sin recargar la página; cada URL también abre directamente.
function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const {
    favorites,
    notice,
    storageWarning,
    clearNotice,
    clearStorageWarning,
  } = usePlaces();
  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo?.(0, 0);
  }, [location.pathname]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(clearNotice, 4500);
    return () => clearTimeout(timer);
  }, [notice, clearNotice]);
  return (
    <div className="app-shell">
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <aside className={`sidebar ${menuOpen ? "is-open" : ""}`}>
        <Link to="/" className="brand" aria-label="Clima Canarias, inicio">
          <span className="brand-symbol">
            <SunMedium size={29} strokeWidth={1.7} />
          </span>
          <span>
            Clima<span>Canarias</span>
          </span>
        </Link>
        <button
          type="button"
          className="mobile-close icon-button"
          aria-label="Cerrar menú"
          onClick={() => setMenuOpen(false)}
        >
          <X size={21} />
        </button>
        <p className="sidebar-label">TU VENTANA AL EXTERIOR</p>
        <nav aria-label="Navegación principal">
          <NavLink to="/" end>
            <Home size={21} /> Inicio
          </NavLink>
          <NavLink to="/favoritos">
            <Heart size={21} /> Favoritos{" "}
            <span className="nav-count">{favorites.length}</span>
          </NavLink>
          <NavLink to="/explorar">
            <Map size={21} /> Explorar
          </NavLink>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-sun">
            <SunMedium size={35} strokeWidth={1.3} />
          </div>
          <p>
            Un pequeño vistazo.
            <br />
            <strong>Un gran día por delante.</strong>
          </p>
          <span>DESDE CANARIAS, AL MUNDO</span>
        </div>
      </aside>
      {menuOpen && (
        <button
          className="menu-backdrop"
          aria-label="Cerrar navegación"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <div className="main-shell">
        <header className="topbar">
          <button
            className="mobile-menu icon-button"
            type="button"
            aria-label="Abrir menú"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={23} />
          </button>
          <SearchBox />
          <LocalClock />
          <div className="profile-badge" aria-hidden="true">
            CC
          </div>
        </header>
        <main id="contenido" className="page-content">
          <Outlet />
        </main>
        <footer className="app-footer">
          <span>
            <SunMedium size={15} /> Clima Canarias{" "}
            <span className="footer-separator">·</span> Tu ventana al exterior
          </span>
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
            Datos de Open-Meteo <ArrowUpRight size={12} />
          </a>
        </footer>
      </div>
      {storageWarning && (
        <div className="storage-warning" role="alert">
          <p>{storageWarning}</p>
          <button
            className="icon-button"
            type="button"
            aria-label="Cerrar aviso de almacenamiento"
            onClick={clearStorageWarning}
          >
            <X size={17} />
          </button>
        </div>
      )}
      <div
        className="toast-region"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {notice && (
          <div className="toast">
            <Heart size={17} />
            <span>{notice}</span>
            <button
              className="icon-button"
              aria-label="Cerrar notificación"
              type="button"
              onClick={clearNotice}
            >
              <X size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <PlacesProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="favoritos" element={<FavoritesPage />} />
            <Route
              path="explorar"
              element={
                <Suspense fallback={<LoadingPanel />}>
                  <ExplorePage />
                </Suspense>
              }
            />
            <Route path="ciudad/:id" element={<CityPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </PlacesProvider>
    </BrowserRouter>
  );
}
