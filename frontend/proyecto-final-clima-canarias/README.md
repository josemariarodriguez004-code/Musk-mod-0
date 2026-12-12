# Clima Canarias

Proyecto final de Frontend · Opción 2: aplicación del tiempo.

**Autor:** José María Rodríguez.

Clima Canarias permite buscar localidades de cualquier país, consultar las condiciones actuales y la previsión, explorar ubicaciones en un mapa y guardar ciudades favoritas. Puerto del Rosario, Santa Cruz de Tenerife y Las Palmas de Gran Canaria sirven como ubicaciones iniciales. Los datos meteorológicos se obtienen de Open-Meteo mediante peticiones reales.

Utiliza React con Vite, React Router para la navegación, Axios para las peticiones, CSS para la interfaz y Leaflet con React Leaflet para el mapa.

- [Abrir Clima Canarias en Vercel](https://clima-canarias.vercel.app/)
- [Diseño en Figma · Inicio en móvil](https://www.figma.com/design/zAPI6TlUkNhahrLPwLUZO3?node-id=5-649)
- Bocetos móviles exportados de Figma para consultarlos sin cuenta: [Inicio](diseno/inicio.png), [Detalle](diseno/detalle.png) y [Favoritos](diseno/favoritos.png). Las cifras de los bocetos son ilustrativas.

## Ejecutar el proyecto

Se necesita **Node.js 22.12.0 o posterior** y npm. Abre una terminal en la carpeta que contiene `package.json`; en el repositorio está en `frontend/proyecto-final-clima-canarias`.

```bash
# Instala las versiones registradas en package-lock.json.
npm ci

# Inicia el servidor de desarrollo; abre la dirección que indique Vite.
npm run dev
```

Para generar y revisar la versión de producción:

```bash
# Compila la aplicación en la carpeta dist.
npm run build

# Sirve esa compilación para comprobarla localmente.
npm run preview
```

Para ejecutar las pruebas:

```bash
npm test

# Opcional: genera el informe de cobertura.
npm run test:coverage
```

Las pruebas usan Jest, React Testing Library y jsdom. Los datos de prueba aislados están en `tests/fixtures.js`; la aplicación utiliza el servicio real. Las consultas simuladas hacen que las pruebas no dependan del tiempo meteorológico ni de la disponibilidad de Internet.

## Funcionamiento

La búsqueda espera 350 milisegundos tras escribir para reducir las consultas. A partir de dos caracteres solicita coincidencias al geocodificador. Cada resultado muestra su localidad y región para distinguir nombres repetidos. Seleccionar una ciudad abre su detalle sin recargar la página.

El detalle reúne la temperatura, la sensación térmica, la humedad, el viento y la precipitación. También muestra la evolución por horas, la previsión diaria y los horarios de amanecer y atardecer. Los iconos y las descripciones en español se obtienen de los códigos meteorológicos WMO.

Las consultas meteorológicas solicitan **72 horas y 7 días**. Las vistas presentan una selección de las próximas horas para facilitar la lectura. Se usan grados Celsius, kilómetros por hora y milímetros. `timezone=auto` resuelve la zona de la ubicación consultada: las horas de Tokio, Madrid o Canarias se presentan como horas locales de esas ciudades, aunque el navegador esté en otra zona.

Las coordenadas, el nombre y la zona viajan en la dirección del detalle. Esto permite recargar o compartir esa ruta sin depender del estado de una navegación anterior. Las coordenadas se validan antes de pedir la previsión.

### Rutas

| Ruta                | Vista                                                                                                 |
| ------------------- | ----------------------------------------------------------------------------------------------------- |
| `/`                 | Inicio con Puerto del Rosario y las ciudades iniciales de Canarias.                                   |
| `/ciudad/:id`       | Detalle meteorológico; los parámetros `lat`, `lon`, `nombre`, `pais` y `zona` conservan la ubicación. |
| `/favoritos`        | Ciudades guardadas y acceso a sus previsiones.                                                        |
| `/explorar`         | Mapa interactivo para seleccionar una ciudad o un punto por coordenadas.                              |
| Cualquier otra ruta | Página de ubicación no encontrada con enlace a Inicio.                                                |

### Favoritos e historial

Se pueden guardar hasta **12 ciudades favoritas**. El historial de la interfaz conserva las **5 consultas más recientes**, sin repetir ciudades. Ambos se guardan en `localStorage` del navegador y se recuperan al recargar, sin iniciar sesión ni crear una cuenta. No se sincronizan entre dispositivos y se pierden si se borran los datos del sitio.

Si el navegador bloquea el almacenamiento, se muestra un aviso y la aplicación sigue funcionando durante la sesión. Las lecturas descartan entradas inválidas y manejan JSON dañado para evitar que un dato guardado impida abrir la página.

### Carga y errores

Cada consulta presenta un estado de carga. Ante un fallo de conexión o del servicio se muestra un mensaje y una acción para reintentar. Una búsqueda sin coincidencias tiene su propio mensaje. Un dato meteorológico ausente se representa con `—`, sin convertirlo en un cero inventado.

`AbortController` y Axios cancelan peticiones obsoletas al cambiar de búsqueda o de localidad. Además, se ignoran respuestas de componentes desmontados para evitar que una consulta lenta sustituya los datos de la ciudad actual. Una caché en memoria de cinco minutos reduce consultas repetidas; el botón de actualizar solicita datos nuevos.

## Organización del código

| Ruta                                   | Propósito                                                                    |
| -------------------------------------- | ---------------------------------------------------------------------------- |
| `index.html`                           | Contenedor HTML de la aplicación.                                            |
| `src/main.jsx`                         | Monta React, carga los estilos y activa StrictMode.                          |
| `src/App.jsx`                          | Marco común, navegación y definición de rutas con React Router.              |
| `src/pages/`                           | Vistas HomePage, CityPage, FavoritesPage, ExplorePage y NotFoundPage.        |
| `src/components/`                      | Buscador, iconos y paneles reutilizables del tiempo.                         |
| `src/components/MapView.jsx`           | Mapa de Leaflet, teselas y selección de coordenadas.                         |
| `src/hooks/useForecast.js`             | Carga de previsiones, caché temporal, cancelación y reintento.               |
| `src/hooks/usePlaces.jsx`              | Estado compartido de favoritos e historial; construcción de rutas de ciudad. |
| `src/services/weatherApi.js`           | Peticiones Axios, validación de respuestas y normalización de datos.         |
| `src/lib/cities.js`                    | Ubicaciones iniciales, validación y claves de ciudades.                      |
| `src/lib/weather.js`                   | Descripciones WMO y formatos de unidades, fechas y horas.                    |
| `src/lib/storage.js`                   | Lectura y escritura segura en localStorage.                                  |
| `public/`                              | Recursos estáticos.                                                          |
| `tests/`                               | Pruebas y datos aislados de prueba.                                          |
| `vite.config.mjs`                      | Configuración de Vite y React.                                               |
| `jest.config.cjs` y `babel.config.cjs` | Entorno y transformación de las pruebas.                                     |
| `vercel.json`                          | Compilación y reescritura de rutas para el alojamiento SPA.                  |

Los comentarios del código explican las decisiones de estado, las peticiones, la cancelación, la persistencia y el tratamiento de fechas.

## Servicios y atribución

- Meteorología: [Open-Meteo Weather Forecast API](https://open-meteo.com/en/docs), endpoint `https://api.open-meteo.com/v1/forecast`.
- Búsqueda: [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api), endpoint `https://geocoding-api.open-meteo.com/v1/search`.
- Localidades y datos geográficos: [GeoNames](https://www.geonames.org/), a través del servicio de geocodificación de Open-Meteo.
- Mapa: Leaflet y React Leaflet, con teselas de [OpenStreetMap y sus colaboradores](https://www.openstreetmap.org/copyright). La atribución permanece visible en el mapa.

Open-Meteo ofrece acceso sin clave para el uso no comercial de este proyecto educativo. Deben respetarse sus [condiciones de uso](https://open-meteo.com/en/terms) y la atribución de datos [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). El proyecto no requiere un archivo de secretos ni una cuenta de la API.

## Despliegue en Vercel

Al importar el repositorio, selecciona `frontend/proyecto-final-clima-canarias` como **Root Directory**, el preset **Vite**, `npm run build` como comando de compilación y `dist` como directorio de salida. No hacen falta variables de entorno para Open-Meteo.

`vercel.json` redirige las rutas de la aplicación a `index.html` y conserva el acceso a los archivos estáticos. La reescritura permite abrir o recargar directamente un detalle de ciudad sin recibir un error 404 del servidor. Después del despliegue hay que comprobar esas rutas desde una pestaña nueva.

## Pasos de comprobación manual

- Abrir Inicio y comprobar las ciudades iniciales, sus estados de carga y sus datos.
- Buscar una ciudad, distinguir resultados del mismo nombre y abrir su detalle.
- Probar una búsqueda sin coincidencias y limpiar el texto.
- Consultar una ciudad de otra zona horaria y revisar sus horas locales.
- Seleccionar distintas horas y revisar las temperaturas y la previsión diaria.
- Añadir y quitar favoritos; recargar y comprobar la persistencia.
- Consultar varias ciudades y comprobar el orden del historial y que no se repiten.
- Explorar el mapa, elegir una ubicación y consultar su previsión.
- Recargar una dirección de detalle y comprobar que conserva la ciudad.
- Simular un fallo de red, revisar el mensaje y usar Reintentar tras recuperar la conexión.
- Revisar el diseño en móvil y escritorio, y recorrer buscador, enlaces y botones con el teclado.
- Ejecutar las pruebas y compilar la versión final que se vaya a entregar.

## Verificación del 12 de diciembre de 2026

- 27 pruebas aprobadas en 7 suites de Jest y React Testing Library.
- Compilación de producción correcta con `npm run build`.
- Navegación comprobada en anchuras de 320, 375, 390, 768, 1024 y 1440 píxeles, sin desbordamiento horizontal.
- Búsqueda de Tokio, detalle con siete días, favoritos tras recargar, eliminación de favoritos, mapa con selección de coordenadas y rechazo de enlaces inválidos comprobados en navegador.
- En Vercel se verificó el acceso sin iniciar sesión a Inicio, Favoritos, Explorar y al detalle de Puerto del Rosario. En la web publicada se comprobó la consulta directa de Open-Meteo, la persistencia de Tokio en Favoritos tras recargar y la apertura de la previsión de Santa Cruz de Tenerife desde el mapa.

## Alcance y limitaciones

Es un proyecto educativo sin garantía de disponibilidad del servicio externo. Necesita conexión para buscar y consultar el tiempo; no incluye funcionamiento meteorológico sin conexión ni sincronización de favoritos con un servidor.

Las condiciones actuales de Open-Meteo se basan en modelos meteorológicos, con intervalos de actualización del proveedor. No equivalen a una lectura instantánea de un sensor situado en la ciudad. Las previsiones pueden variar y no sustituyen avisos oficiales ni un servicio con acuerdos de disponibilidad. La hora meteorológica indica el instante de los datos del modelo; la hora de actualización de la aplicación indica cuándo se recibió la respuesta.
