
import { API_BASE_URL } from './config.js'; // Dirección base de la API.
import { validarComercialId } from './logica.js'; // Validación del apartado D.

// ==================================================
// 1. CLASE PERSONALIZADA PARA ERRORES
// ==================================================

export class ApiError extends Error {

  constructor(message, status) {
    super(message); // Inicializa el mensaje de error.
    this.status = status; // Guarda el código asociado al error.
  }
}

// ==================================================
// 2. FUNCIÓN GENERAL PARA PETICIONES HTTP
// ==================================================

async function request(method, path, body) {

  let resp;

  try {

    resp = await fetch(API_BASE_URL + path, {

      method, // Método HTTP.

      headers: body !== undefined
        ? { 'Content-Type': 'application/json' }
        : {},

      body: body !== undefined
        ? JSON.stringify(body)
        : undefined,
    });

  } catch (e) {

    throw new ApiError(
      'No se puede conectar con el servicio CRM. Comprueba que está arrancado.',
      0
    );
  }

  if (resp.status === 204) return null; // Respuesta sin contenido.

  let data = null;

  try {

    data = await resp.json(); // Convierte el JSON recibido.

  } catch (e) { /* sin cuerpo JSON */ }

  if (!resp.ok) {

    throw new ApiError(
      (data && data.message) || `Error ${resp.status}`,
      resp.status
    );
  }

  return data; // Devuelve los datos recibidos.
}

// ==================================================
// 3. CONSTRUCCIÓN DE PARÁMETROS DE CONSULTA
// ==================================================

function qs(params) {

  const p = new URLSearchParams();

  Object.entries(params || {}).forEach(([k, v]) => {

    if (v !== undefined && v !== null && String(v).trim() !== '') {
      p.set(k, v);
    }
  });

  const s = p.toString();

  return s ? `?${s}` : '';
}

// ==================================================
// 4. VALIDACIÓN PREVIA DEL COMERCIAL (APARTADO D)
// ==================================================

function comprobarComercial(datos) {

  const comercialId = datos?.comercialId ?? null; // La asignación es opcional.

  if (!validarComercialId(comercialId)) {

    throw new ApiError(
      'El identificador comercial debe ser un número entero positivo.',
      400
    ); // Interrumpe la operación antes de ejecutar fetch().
  }
}

// ==================================================
// 5. CLIENTES
// ==================================================

export const listarClientes = (filtros) =>
  request('GET', '/clientes' + qs(filtros));

export const obtenerCliente = (id) =>
  request('GET', `/clientes/${id}`);

export async function crearCliente(c) {

  comprobarComercial(c); // Valida antes de enviar la petición.

  return request('POST', '/clientes', c);
}

export async function actualizarCliente(id, c) {

  comprobarComercial(c); // Valida antes de enviar la petición.

  return request('PUT', `/clientes/${id}`, c);
}

export const bajaCliente = (id) =>
  request('DELETE', `/clientes/${id}`);

export const resumenCliente = (id) =>
  request('GET', `/clientes/${id}/resumen`);

// ==================================================
// 6. CONTACTOS
// ==================================================

export const listarContactos = (clienteId) =>
  request('GET', `/clientes/${clienteId}/contactos`);

export const crearContacto = (clienteId, c) =>
  request('POST', `/clientes/${clienteId}/contactos`, c);

export const actualizarContacto = (id, c) =>
  request('PUT', `/contactos/${id}`, c);

export const borrarContacto = (id) =>
  request('DELETE', `/contactos/${id}`);

// ==================================================
// 7. OPORTUNIDADES COMERCIALES
// ==================================================

export const listarOportunidades = (filtros) =>
  request('GET', '/oportunidades' + qs(filtros));

export const crearOportunidad = (o) =>
  request('POST', '/oportunidades', o);

export const cambiarEtapa = (id, etapa) =>
  request('PATCH', `/oportunidades/${id}/etapa`, { etapa });

// ==================================================
// 8. INTERACCIONES
// ==================================================

export const crearInteraccion = (clienteId, i) =>
  request('POST', `/clientes/${clienteId}/interacciones`, i);

// ==================================================
// 9. COMERCIALES Y ESTADÍSTICAS (APARTADO D)
// ==================================================

export const listarComerciales = () =>
  request('GET', '/comerciales');

export const obtenerEstadisticas = () =>
  request('GET', '/estadisticas');
