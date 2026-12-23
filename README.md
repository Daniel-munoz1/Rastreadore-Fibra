# Rastreador de fibra

Ubica en un mapa 3D el daño medido con OTDR, sobre las rutas de un archivo KMZ.

## Uso en campo
1. La primera vez, en **Ajustes**, carga el mapa (clave de Google Maps) y el KMZ.
2. Marca tu ubicación con **Poner cursor** o **Ubicarme donde estoy**.
3. Elige **hacia el nodo** o **hacia el cliente** y escribe los metros del OTDR.

El nodo se toma del marcador "Media Commerce" del KMZ, o se fija a mano.

- **Maps, Waze o Earth** abre el punto del daño.
- **Contenido del KMZ** muestra carpetas, rutas y puntos.

## Archivos
- `index.html`: pantalla
- `css/estilos.css`: distribución (mapa a la izquierda, controles a la derecha)
- `js/geo.js`: distancias y caminos
- `js/kmz.js`: lectura del KMZ
- `js/app.js`: mapa y botones

## Límites
- El metraje depende del trazado del KMZ, la holgura y las reservas configuradas.
- Falta validarlo contra mediciones reales en campo.
- No subir el KMZ ni la clave al repositorio.
