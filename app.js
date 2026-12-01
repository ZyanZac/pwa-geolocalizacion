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