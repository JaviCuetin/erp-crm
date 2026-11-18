// Todas las llamadas fetch al crm-service están aquí.
import { API_BASE_URL } from './config.js';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(method, path, body) {
  let resp;
  try {
    resp = await fetch(API_BASE_URL + path, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : {},
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    throw new ApiError('No se puede conectar con el servicio CRM. Comprueba que está arrancado.', 0);
  }
  if (resp.status === 204) return null;
  let data = null;
  try {
    data = await resp.json();
  } catch (e) { /* sin cuerpo JSON */ }
  if (!resp.ok) {
    // Cuerpo de error común: { timestamp, status, error, message, path }
    throw new ApiError((data && data.message) || `Error ${resp.status}`, resp.status);
  }
  return data;
}

function qs(params) {
  const p = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v).trim() !== '') p.set(k, v);
  });
  const s = p.toString();
  return s ? `?${s}` : '';
}

// ---- Clientes ----
export const listarClientes = (filtros) => request('GET', '/clientes' + qs(filtros));
export const obtenerCliente = (id) => request('GET', `/clientes/${id}`);
export const crearCliente = (c) => request('POST', '/clientes', c);
export const actualizarCliente = (id, c) => request('PUT', `/clientes/${id}`, c);
export const bajaCliente = (id) => request('DELETE', `/clientes/${id}`);
export const resumenCliente = (id) => request('GET', `/clientes/${id}/resumen`);

// ---- Contactos ----
export const listarContactos = (clienteId) => request('GET', `/clientes/${clienteId}/contactos`);
export const crearContacto = (clienteId, c) => request('POST', `/clientes/${clienteId}/contactos`, c);
export const actualizarContacto = (id, c) => request('PUT', `/contactos/${id}`, c);
export const borrarContacto = (id) => request('DELETE', `/contactos/${id}`);

// ---- Oportunidades ----
export const listarOportunidades = (filtros) => request('GET', '/oportunidades' + qs(filtros));
export const crearOportunidad = (o) => request('POST', '/oportunidades', o);
export const cambiarEtapa = (id, etapa) => request('PATCH', `/oportunidades/${id}/etapa`, { etapa });

// ---- Interacciones ----
export const crearInteraccion = (clienteId, i) => request('POST', `/clientes/${clienteId}/interacciones`, i);

// ---- Comerciales (RRHH, I7) y estadísticas ----
export const listarComerciales = () => request('GET', '/comerciales');
export const obtenerEstadisticas = () => request('GET', '/estadisticas');
