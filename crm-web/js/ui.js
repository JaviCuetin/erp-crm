// Utilidades de interfaz comunes: menú, avisos, formato.
import { PORTAL_URL } from './config.js';

export const ETAPAS = ['PROSPECCION', 'CUALIFICACION', 'PROPUESTA', 'NEGOCIACION', 'GANADA', 'PERDIDA'];
export const ETAPA_LABEL = {
  PROSPECCION: 'Prospección', CUALIFICACION: 'Cualificación', PROPUESTA: 'Propuesta',
  NEGOCIACION: 'Negociación', GANADA: 'Ganada', PERDIDA: 'Perdida',
};

export function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function fmtEuro(n) {
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(Number(n || 0));
}

export function fmtFecha(f) {
  if (!f) return '—';
  const d = new Date(f);
  return isNaN(d) ? esc(f) : d.toLocaleDateString('es-ES');
}

export function fmtFechaHora(f) {
  if (!f) return '—';
  const d = new Date(f);
  return isNaN(d) ? esc(f) : d.toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' });
}

export function badge(estado) {
  return `<span class="badge badge-${esc(String(estado).toLowerCase())}">${esc(estado)}</span>`;
}

/** Pinta cabecera con el menú común. `activa` = clave de la página actual. */
export function montarLayout(activa) {
  const enlaces = [
    ['dashboard', 'index.html', 'Cuadro de mando'],
    ['clientes', 'clientes.html', 'Clientes'],
    ['pipeline', 'pipeline.html', 'Pipeline'],
  ];
  const header = document.createElement('header');
  header.className = 'topbar';
  header.innerHTML = `
    <a class="brand" href="index.html">CRM <small>Distribuciones Meseta</small></a>
    <nav>
      ${enlaces.map(([k, href, txt]) =>
        `<a href="${href}" class="${k === activa ? 'active' : ''}">${txt}</a>`).join('')}
      <a class="portal" href="${PORTAL_URL}">← Portal ERP</a>
    </nav>`;
  document.body.prepend(header);
  if (!document.getElementById('toasts')) {
    const t = document.createElement('div');
    t.id = 'toasts';
    t.setAttribute('aria-live', 'polite');
    document.body.append(t);
  }
}

/** Aviso temporal. tipo: ok | error | warn */
export function toast(mensaje, tipo = 'ok') {
  const el = document.createElement('div');
  el.className = `toast toast-${tipo}`;
  el.textContent = mensaje;
  document.getElementById('toasts').append(el);
  setTimeout(() => el.remove(), tipo === 'error' ? 7000 : 3500);
}

export function mostrarError(e) {
  toast(e.message || 'Error inesperado', 'error');
}

export function param(nombre) {
  return new URLSearchParams(location.search).get(nombre);
}

/** Rellena un <select> con opciones [{value,label}] y una primera opción vacía opcional. */
export function rellenarSelect(select, opciones, vacio) {
  select.innerHTML = (vacio !== undefined ? `<option value="">${esc(vacio)}</option>` : '')
    + opciones.map((o) => `<option value="${esc(o.value)}">${esc(o.label)}</option>`).join('');
}
