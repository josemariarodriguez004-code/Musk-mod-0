import {
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CircleHelp,
} from "lucide-react";
import { getWeatherInfo } from "../lib/weather";

// Los códigos meteorológicos se representan como vectores: siguen siendo nítidos
// en móvil y no necesitan descargar una imagen para cada estado del tiempo.
export default function WeatherIcon({
  code,
  isDay = true,
  size = 48,
  className = "",
}) {
  const { icon, label } = getWeatherInfo(code, isDay ?? true);
  const icons = {
    sun: Sun,
    moon: Moon,
    "sun-cloud": isDay ? CloudSun : CloudMoon,
    cloud: Cloud,
    fog: CloudFog,
    drizzle: CloudDrizzle,
    rain: CloudRain,
    snow: CloudSnow,
    storm: CloudLightning,
    unknown: CircleHelp,
  };
  // Sin amanecer/atardecer no se deduce una fase: un icono neutro evita
  // representar sol o luna cuando ese dato no está disponible.
  const needsDayPeriod = ["sun", "moon", "sun-cloud"].includes(icon);
  const Icon =
    isDay === null && needsDayPeriod ? CircleHelp : icons[icon] || CircleHelp;
  return (
    <Icon
      size={size}
      strokeWidth={1.55}
      className={`weather-icon ${className}`}
      aria-hidden="true"
      data-weather={label}
    />
  );
}
