'use strict';
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(e => console.error('SW:', e)));
}
const btn = document.getElementById('btn-ubicar');
const coordsEl = document.getElementById('coordenadas');
const estadoEl = document.getElementById('estado');
const OPCIONES = { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 };
const MENSAJES = {
    1: 'Permiso de ubicación denegado.',
    2: 'Ubicación no disponible (sin señal GPS o red).',
    3: 'Tiempo de espera agotado.'
};
let map = null;
let marker = null;
function mostrar(lat, lng) {
    coordsEl.textContent = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    if (!map) {
        map = L.map('mapa').setView([lat, lng], 16);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; OpenStreetMap contributors'
        }).addTo(map);
        marker = L.marker([lat, lng]).addTo(map).bindPopup('Ubicación actual').openPopup();
    } else {
        map.setView([lat, lng], 16);
        marker.setLatLng([lat, lng]).openPopup();
    }
}
btn.addEventListener('click', () => {
    if (!('geolocation' in navigator)) {
        estadoEl.textContent = 'Geolocalización no soportada.';
        return;
    }
    btn.disabled = true;
    estadoEl.textContent = 'Solicitando ubicación...';
    navigator.geolocation.getCurrentPosition(
        ({ coords }) => { mostrar(coords.latitude, coords.longitude); estadoEl.textContent = ''; btn.disabled = false; },
        err => { estadoEl.textContent = MENSAJES[err.code] || 'Error desconocido.'; btn.disabled = false; },
        OPCIONES
    );
});

let watchId = null;
const DESTINO = { lat: 20.2772, lng: -97.9580, radio: 30 };
function metros(a, b, c, d) {
    const R = 6371000, r = x => x * Math.PI / 180;
    const h = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
}
function avisar() {
    if ('vibrate' in navigator) navigator.vibrate([200, 100, 200]);
    else estadoEl.textContent = 'Llegaste al destino (vibración no soportada en este dispositivo).';
}
function alternarSeguimiento() {
    if (watchId !== null) { navigator.geolocation.clearWatch(watchId); watchId = null; estadoEl.textContent = 'Seguimiento detenido.'; return; }
    watchId = navigator.geolocation.watchPosition(
        ({ coords }) => {
            mostrar(coords.latitude, coords.longitude);
            if (metros(coords.latitude, coords.longitude, DESTINO.lat, DESTINO.lng) <= DESTINO.radio) avisar();
        },
        err => { estadoEl.textContent = MENSAJES[err.code] || 'Error desconocido.'; },
        OPCIONES
    );
}