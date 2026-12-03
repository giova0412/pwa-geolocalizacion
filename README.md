# GeoPWA UTXJ — Semana 13: Acceso al Dispositivo en PWA

Mini PWA de geolocalización con mapa interactivo (Leaflet.js + OpenStreetMap).

## Estructura (Paso 1)

```
pwa-geolocalizacion/
├── index.html      → Interfaz: botones, coordenadas y contenedor del mapa (Paso 3)
├── styles.css      → Estilos
├── app.js          → Geolocation API, Leaflet, errores, watchPosition y vibración (Pasos 4, 5, 6 y reto)
├── sw.js           → Service Worker con caché del cascarón de la app (Paso 7)
├── manifest.json   → Configuración de instalación de la PWA (Paso 2)
└── icon-192.png    → Ícono de la app
```

## Cómo ejecutarla

Requiere **contexto seguro** (localhost o HTTPS), si no, el GPS no funciona.

- **VS Code + Live Server:** abre la carpeta `pwa-geolocalizacion`, clic derecho en `index.html` → *Open with Live Server*.
- **O con Python:** `python -m http.server 5500` dentro de la carpeta y abre `http://localhost:5500`.

## Cómo probar (Paso 8)

1. Clic en **Obtener Ubicación** y acepta el permiso de ubicación.
2. `F12` → menú `⋮` → *More tools* → **Sensors** → en *Location* elige una ciudad o escribe latitud/longitud.
3. Vuelve a dar clic en *Obtener Ubicación*: el marcador se mueve.

## Reto de ampliación

- **Iniciar rastreo:** usa `watchPosition()`, sigue la posición en tiempo real y dibuja la ruta en naranja.
- **Destino:** haz clic en el mapa para colocar el destino; se muestra la distancia.
- Al quedar a **30 m o menos** del destino, el teléfono **vibra** (Vibration API) y aparece “¡Llegaste a tu destino!”.
- **Probar vibración:** prueba la vibración manualmente (solo se siente en Android).

## Manejo de errores (Paso 6)

| Código | Constante | Significado |
|---|---|---|
| 1 | PERMISSION_DENIED | El usuario rechazó el acceso al GPS |
| 2 | POSITION_UNAVAILABLE | Sin señal satelital o de red |
| 3 | TIMEOUT | Tiempo de espera agotado |

Opciones usadas: `enableHighAccuracy: true`, `timeout: 10000`, `maximumAge: 0`.

> Nota: si cambias el código y no ves los cambios, el Service Worker está sirviendo la versión en caché.
> Cambia `CACHE_NAME` en `sw.js` (ej. `geopwa-v2`) o en DevTools → *Application* → *Service Workers* marca *Update on reload*.

## Publicar en GitHub Pages

1. Sube este repositorio a GitHub.
2. En el repositorio: **Settings → Pages → Build and deployment → Source: Deploy from a branch**.
3. Elige la rama **main** y la carpeta **/ (root)** → **Save**.
4. En 1–2 minutos queda en `https://<tu-usuario>.github.io/<nombre-del-repo>/`.

GitHub Pages usa **HTTPS**, así que la geolocalización, el Service Worker y la instalación de la PWA funcionan (también desde el celular).
