// =====================================================
// GeoPWA UTXJ - Semana 13: Acceso al Dispositivo en PWA
// =====================================================

// ---------- Referencias a la interfaz ----------
const btnUbicar = document.getElementById('btn-ubicar');
const btnRastrear = document.getElementById('btn-rastrear');
const btnVibrar = document.getElementById('btn-vibrar');
const txtCoordenadas = document.getElementById('coordenadas');
const txtPrecision = document.getElementById('precision');
const txtDestino = document.getElementById('destino');
const txtDistancia = document.getElementById('distancia');
const txtEstado = document.getElementById('estado');
const txtRed = document.getElementById('estado-red');

// ---------- Paso 6: opciones de precisión ----------
const OPCIONES_GPS = {
  enableHighAccuracy: true, // Activa el chip GPS de alta precisión
  timeout: 10000,           // Límite en milisegundos para responder
  maximumAge: 0             // No usar posiciones guardadas en caché
};

const RADIO_LLEGADA = 30; // metros para considerar que llegaste al destino

let marcadorActual = null;
let marcadorDestino = null;
let ruta = null;
let watchId = null;
let yaLlego = false;

// ---------- Mapa con Leaflet.js ----------
// Se crea una sola vez al cargar la página (vista general de México)
const map = L.map('mapa').setView([23.6, -102.5], 5);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap'
}).addTo(map);

// Reto: clic en el mapa para fijar el destino
map.on('click', (e) => fijarDestino(e.latlng));

function mostrarEstado(mensaje, tipo = 'ok') {
  txtEstado.textContent = mensaje;
  txtEstado.className = `estado ${tipo}`;
}

// ---------- Paso 6: códigos de error ----------
function manejarError(err) {
  let mensaje;
  switch (err.code) {
    case err.PERMISSION_DENIED:    // 1
      mensaje = 'Permiso denegado: el usuario rechazó el acceso al GPS.';
      break;
    case err.POSITION_UNAVAILABLE: // 2
      mensaje = 'Posición no disponible: sin señal satelital o de red.';
      break;
    case err.TIMEOUT:              // 3
      mensaje = 'Tiempo de espera agotado.';
      break;
    default:
      mensaje = err.message;
  }
  mostrarEstado('❌ ' + mensaje, 'error');
  alert('Error: ' + mensaje);
  btnUbicar.disabled = false;
  if (err.code === err.PERMISSION_DENIED) detenerRastreo();
}

// ---------- Paso 5: mostrar la posición en el mapa ----------
function pintarPosicion(pos) {
  // Paso 4.3: extraer datos
  const { latitude, longitude, accuracy } = pos.coords;
  const punto = [latitude, longitude];

  txtCoordenadas.textContent = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
  txtPrecision.textContent = `± ${Math.round(accuracy)} m`;

  if (!marcadorActual) {
    marcadorActual = L.marker(punto).addTo(map).bindPopup('Ubicación actual').openPopup();
    map.setView(punto, 16);
  } else {
    marcadorActual.setLatLng(punto);
    map.panTo(punto);
  }

  revisarDestino(punto);
}

// ---------- Pasos 4 y 5: obtener la ubicación ----------
btnUbicar.addEventListener('click', () => {
  // Paso 4.1: validar soporte
  if (!('geolocation' in navigator)) {
    mostrarEstado('❌ Tu navegador no soporta geolocalización.', 'error');
    return;
  }

  btnUbicar.disabled = true;
  mostrarEstado('⏳ Obteniendo ubicación...');

  // Paso 4.2: solicitar posición con callbacks
  navigator.geolocation.getCurrentPosition((pos) => {
    mostrarEstado('✅ Ubicación obtenida.');
    pintarPosicion(pos);
    btnUbicar.disabled = false;
  }, manejarError, OPCIONES_GPS);
});

// ---------- Reto: watchPosition() ----------
function iniciarRastreo() {
  watchId = navigator.geolocation.watchPosition((pos) => {
    mostrarEstado('🛰️ Rastreando en tiempo real...');
    pintarPosicion(pos);

    // Dibuja el recorrido
    const punto = [pos.coords.latitude, pos.coords.longitude];
    if (!ruta) {
      ruta = L.polyline([punto], { color: '#ea580c', weight: 4 }).addTo(map);
    } else {
      ruta.addLatLng(punto);
    }
  }, manejarError, OPCIONES_GPS);

  btnRastrear.textContent = 'Detener rastreo';
  btnRastrear.classList.add('activo');
}

function detenerRastreo() {
  if (watchId !== null) {
    navigator.geolocation.clearWatch(watchId);
    watchId = null;
  }
  btnRastrear.textContent = 'Iniciar rastreo';
  btnRastrear.classList.remove('activo');
}

btnRastrear.addEventListener('click', () => {
  if (!('geolocation' in navigator)) {
    mostrarEstado('❌ Tu navegador no soporta geolocalización.', 'error');
  } else if (watchId === null) {
    iniciarRastreo();
  } else {
    detenerRastreo();
    mostrarEstado('⏹️ Rastreo detenido.');
  }
});

// ---------- Reto: destino y vibración al llegar ----------
function fijarDestino(latlng) {
  if (!marcadorDestino) {
    marcadorDestino = L.circleMarker(latlng, {
      radius: 9, color: '#ea580c', fillColor: '#ea580c', fillOpacity: 0.7
    }).addTo(map).bindPopup('Destino');
  } else {
    marcadorDestino.setLatLng(latlng);
  }
  txtDestino.textContent = `${latlng.lat.toFixed(6)}, ${latlng.lng.toFixed(6)}`;
  yaLlego = false;
  if (marcadorActual) revisarDestino(marcadorActual.getLatLng());
}

function revisarDestino(punto) {
  if (!marcadorDestino) return;
  const metros = map.distance(punto, marcadorDestino.getLatLng());
  txtDistancia.textContent = metros >= 1000 ? `${(metros / 1000).toFixed(2)} km` : `${Math.round(metros)} m`;

  if (metros <= RADIO_LLEGADA) {
    if (!yaLlego) vibrar([200, 100, 200, 100, 400]); // vibra solo una vez al llegar
    yaLlego = true;
    mostrarEstado('🎉 ¡Llegaste a tu destino!');
  } else {
    yaLlego = false;
  }
}

// Vibration API (solo se siente en celulares Android)
function vibrar(patron) {
  if ('vibrate' in navigator) {
    navigator.vibrate(patron);
    return true;
  }
  return false;
}

btnVibrar.addEventListener('click', () => {
  if (vibrar([300, 100, 300])) {
    mostrarEstado('📳 Vibración enviada.');
  } else {
    mostrarEstado('⚠️ Este dispositivo no soporta vibración.', 'error');
  }
});

// ---------- Indicador de conexión ----------
function actualizarRed() {
  txtRed.textContent = navigator.onLine ? 'En línea' : 'Sin conexión';
  txtRed.classList.toggle('offline', !navigator.onLine);
}
window.addEventListener('online', actualizarRed);
window.addEventListener('offline', actualizarRed);
actualizarRed();

// ---------- Paso 7: registrar el Service Worker ----------
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then((reg) => console.log('Service Worker registrado:', reg.scope))
      .catch((err) => console.error('Error al registrar el Service Worker:', err));
  });
}
