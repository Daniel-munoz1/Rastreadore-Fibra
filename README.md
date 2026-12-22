# Rastreador de fibra

Aplicación web para técnicos de fibra óptica: ubica sobre una ruta KMZ/KML el daño medido con OTDR.

## Funciones
- Mapa 3D de Google con calles y ubicación GPS.
- Medición desde un punto del mapa, hacia el nodo o hacia el cliente.
- Indica entre qué empalmes cae el daño y permite recorrerlos.
- Holgura del cable y metros de reserva configurables.
- Búsqueda de nodos, clientes y puntos del KMZ.

## Uso
1. Abre la página (GitHub Pages) en Chrome.
2. En **Ajustes**, pega tu clave de Google Maps y toca **Cargar mapa**.
3. Carga el KMZ, elige dónde estás, el sentido y los metros del OTDR.

## Publicar en GitHub Pages
Settings → Pages → Deploy from a branch → `main`, carpeta `/ (root)`.

## Estructura
- `index.html`: interfaz
- `css/estilos.css`: estilos
- `js/app.js`: lectura del KMZ, cálculos y mapa

## Tecnologías
HTML, CSS, JavaScript, JSZip y Google Maps JavaScript API (3D).

## Privacidad y límites
- El KMZ se lee en el navegador y la app no lo guarda en el repositorio.
- No escribas la clave en el código ni subas archivos de la red.
- El resultado es una estimación: depende del trazado del KMZ y de la holgura y reservas configuradas.
