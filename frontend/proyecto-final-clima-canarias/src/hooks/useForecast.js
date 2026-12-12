import { useCallback, useEffect, useState } from "react";
import { getForecast, isRequestCanceled } from "../services/weatherApi";

// Una caché breve evita peticiones duplicadas al volver a una ciudad. La señal
// cancela la petición del componente que se desmonta y evita respuestas antiguas.
const forecastCache = new Map();
const CACHE_TIME = 5 * 60 * 1000;

export default function useForecast(city) {
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState({
    status: "loading",
    data: null,
    error: "",
  });
  const latitude = city?.latitude;
  const longitude = city?.longitude;
  const retry = useCallback(() => setRevision((value) => value + 1), []);

  useEffect(() => {
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      setState({
        status: "error",
        data: null,
        error: "Esta ubicación no tiene coordenadas válidas.",
      });
      return;
    }
    const key = `${latitude},${longitude}`;
    const cached = forecastCache.get(key);
    if (revision === 0 && cached && Date.now() - cached.at < CACHE_TIME) {
      setState({ status: "success", data: cached.data, error: "" });
      return;
    }
    const controller = new AbortController();
    let active = true;
    setState({ status: "loading", data: null, error: "" });
    getForecast(city, { signal: controller.signal })
      .then((data) => {
        if (!active) return;
        forecastCache.set(key, { data, at: Date.now() });
        setState({ status: "success", data, error: "" });
      })
      .catch((error) => {
        if (!active || isRequestCanceled(error)) return;
        setState({
          status: "error",
          data: null,
          error:
            error?.name === "WeatherApiError"
              ? error.message
              : "No hemos podido consultar el tiempo. Comprueba tu conexión e inténtalo de nuevo.",
        });
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [latitude, longitude, revision]);

  return { ...state, retry };
}
