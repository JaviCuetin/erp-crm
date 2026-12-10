
// Utilidades de interfaz comunes: menú, avisos, formato.

import { PORTAL_URL } from './config.js'; // Importa la dirección del portal ERP.


// ==================================================
// 1. ETAPAS DEL PIPELINE COMERCIAL
// ==================================================

export const ETAPAS = [
  'PROSPECCION',
  'CUALIFICACION',
  'PROPUESTA',
  'NEGOCIACION',
  'GANADA',
  'PERDIDA'
]; // Array con las etapas comerciales.

export const ETAPA_LABEL = {
  PROSPECCION: 'Prospección',
  CUALIFICACION: 'Cualificación',
  PROPUESTA: 'Propuesta',
  NEGOCIACION: 'Negociación',
  GANADA: 'Ganada',
  PERDIDA: 'Perdida',
}; // Objeto que relaciona los códigos con etiquetas visuales.


// ==================================================
// 2. ESCAPADO DE CARACTERES HTML
// ==================================================

export function esc(v) {

  return String(v ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Convierte caracteres especiales en entidades HTML.
  // Ayuda a evitar la interpretación de datos como código HTML.
}


// ==================================================
// 3. FORMATO DE MONEDA
// ==================================================

export function fmtEuro(n) {

  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR'
  }).format(Number(n || 0)); // Formatea cantidades monetarias en euros.
}


// ==================================================
// 4. FORMATO DE FECHAS
// ==================================================

export function fmtFecha(f) {

  if (!f) return '—'; // Devuelve un guion si no existe fecha.

  const d = new Date(f); // Convierte el valor en un objeto Date.

  return isNaN(d) ? esc(f) : d.toLocaleDateString('es-ES');
}

export function fmtFechaHora(f) {

  if (!f) return '—';

  const d = new Date(f);

  return isNaN(d) ? esc(f) : d.toLocaleString('es-ES', {
    dateStyle: 'short',
    timeStyle: 'short'
  }); // Formatea fecha y hora.
}


// ==================================================
// 5. ETIQUETAS VISUALES DE ESTADO
// ==================================================

export function badge(estado) {

  return `<span class="badge badge-${esc(String(estado).toLowerCase())}">${esc(estado)}</span>`;

  // Genera una etiqueta HTML con una clase CSS según el estado.
}


// ==================================================
// 6. MENÚ Y LAYOUT COMÚN
// ==================================================

/** Pinta cabecera con el menú común. `activa` = clave de la página actual. */

export function montarLayout(activa) {

  const enlaces = [
    ['dashboard', 'index.html', 'Cuadro de mando'],
    ['clientes', 'clientes.html', 'Clientes'],
    ['pipeline', 'pipeline.html', 'Pipeline'],
  ]; // Array con las páginas disponibles.

  const header = document.createElement('header'); // Crea un elemento HTML.

  header.className = 'topbar'; // Asigna la clase CSS.

  header.innerHTML = `
    <a class="brand" href="index.html">CRM <small>Distribuciones Meseta</small></a>
    <nav>
      ${enlaces.map(([k, href, txt]) =>
    `<a href="${href}" class="${k === activa ? 'active' : ''}">${txt}</a>`).join('')}
      <a class="portal" href="${PORTAL_URL}">← Portal ERP</a>
    </nav>`;

  // map() transforma los elementos del array en enlaces HTML.
  // join('') une todos los enlaces en una sola cadena.
  // La clase active identifica la página actual.

  document.body.prepend(header); // Inserta la cabecera al principio del body.

  if (!document.getElementById('toasts')) {

    const t = document.createElement('div'); // Crea el contenedor de notificaciones.

    t.id = 'toasts';

    t.setAttribute('aria-live', 'polite'); // Mejora la accesibilidad de los avisos.

    document.body.append(t); // Añade el contenedor al final del body.
  }
}


// ==================================================
// 7. NOTIFICACIONES TEMPORALES
// ==================================================

/** Aviso temporal. tipo: ok | error | warn */

export function toast(mensaje, tipo = 'ok') {

  const el = document.createElement('div'); // Crea el aviso.

  el.className = `toast toast-${tipo}`; // Asigna el estilo según el tipo.

  el.textContent = mensaje; // Inserta el mensaje como texto, no como HTML.

  document.getElementById('toasts').append(el); // Muestra la notificación.

  setTimeout(() => el.remove(), tipo === 'error' ? 7000 : 3500);

  // Elimina el aviso después de 7 segundos si es error.
  // Los demás avisos desaparecen después de 3,5 segundos.
}

export function mostrarError(e) {

  toast(e.message || 'Error inesperado', 'error'); // Muestra un aviso de error.
}


// ==================================================
// 8. PARÁMETROS DE LA URL
// ==================================================

export function param(nombre) {

  return new URLSearchParams(location.search).get(nombre);

  // Obtiene el valor de un parámetro de la URL.
}


// ==================================================
// 9. RELLENAR SELECTS DINÁMICAMENTE
// ==================================================

/** Rellena un select con opciones [{value,label}] y una primera opción vacía opcional. */

export function rellenarSelect(select, opciones, vacio) {

  select.innerHTML = (vacio !== undefined ? `<option value="">${esc(vacio)}</option>` : '')
    + opciones.map((o) => `<option value="${esc(o.value)}">${esc(o.label)}</option>`).join('');

  // Genera dinámicamente las opciones del desplegable.
}
