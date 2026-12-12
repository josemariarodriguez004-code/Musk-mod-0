import { Link } from "react-router-dom";
import { CloudSun } from "lucide-react";

export default function NotFoundPage() {
  return (
    <section className="empty-state">
      <CloudSun size={64} strokeWidth={1.3} />
      <span className="section-eyebrow">PARECE QUE HAY NUBES POR AQUÍ</span>
      <h1>Esta página no está en el mapa</h1>
      <p>Puedes volver al inicio y buscar el tiempo de cualquier ciudad.</p>
      <Link className="button button-primary" to="/">
        Volver al inicio
      </Link>
    </section>
  );
}
