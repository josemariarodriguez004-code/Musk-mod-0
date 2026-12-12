import { useEffect } from "react";
import {
  CircleMarker,
  MapContainer,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

function MapActions({ selected, onSelect }) {
  const map = useMap();
  useMapEvents({
    click(event) {
      onSelect({
        latitude: Number(event.latlng.lat.toFixed(5)),
        longitude: Number(event.latlng.lng.toFixed(5)),
      });
    },
  });
  useEffect(() => {
    if (selected)
      map.flyTo(
        [selected.latitude, selected.longitude],
        Math.max(map.getZoom(), 6),
        { duration: 0.6 },
      );
  }, [selected?.latitude, selected?.longitude, map]);
  return null;
}

// OpenStreetMap proporciona las teselas; un clic selecciona coordenadas reales.
// CircleMarker evita depender de imágenes externas para el icono del marcador.
export default function MapView({ selected, cities, onSelect }) {
  return (
    <MapContainer
      center={[28.5, -15.1]}
      zoom={7}
      scrollWheelZoom={false}
      className="weather-map"
      aria-label="Mapa interactivo para seleccionar una ubicación"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapActions selected={selected} onSelect={onSelect} />
      {cities.map((city) => (
        <CircleMarker
          key={city.id}
          center={[city.latitude, city.longitude]}
          radius={7}
          bubblingMouseEvents={false}
          pathOptions={{
            color: "#ffffff",
            weight: 3,
            fillColor: "#8055ac",
            fillOpacity: 1,
          }}
          eventHandlers={{
            click(event) {
              event.originalEvent?.stopPropagation();
              onSelect(city);
            },
          }}
        >
          <Popup>
            <strong>{city.name}</strong>
            <br />
            {city.country}
          </Popup>
        </CircleMarker>
      ))}
      {selected && (
        <CircleMarker
          center={[selected.latitude, selected.longitude]}
          radius={10}
          pathOptions={{
            color: "#39255f",
            weight: 3,
            fillColor: "#dfb86e",
            fillOpacity: 1,
          }}
        />
      )}
    </MapContainer>
  );
}
