
// Todas las llamadas fetch al crm-service están aquí.

import { API_BASE_URL } from './config.js'; // Importa la dirección base de la API.


// ==================================================
// 1. CLASE PERSONALIZADA PARA ERRORES
// ==================================================

export class ApiError extends Error { // Hereda de la clase Error de JavaScript.

  constructor(message, status) {
    super(message); // Inicializa el mensaje de la clase padre.
    this.status = status; // Guarda el código de estado HTTP.
  }
}


// ==================================================
// 2. FUNCIÓN GENERAL PARA PETICIONES HTTP
// ==================================================

async function request(method, path, body) {

  let resp; // Almacena la respuesta HTTP.

  try {

    resp = await fetch(API_BASE_URL + path, { // Realiza una petición asíncrona.

      method, // Método HTTP: GET, POST, PUT, PATCH o DELETE.

      headers: body !== undefined
        ? { 'Content-Type': 'application/json' }
        : {}, // Añade la cabecera JSON cuando existe un cuerpo.

      body: body !== undefined
        ? JSON.stringify(body)
        : undefined, // Convierte el objeto JavaScript en texto JSON.
    });

  } catch (e) {

    // Captura errores de red o peticiones bloqueadas por el navegador.
    throw new ApiError('No se puede conectar con el servicio CRM. Comprueba que está arrancado.', 0);
  }

  if (resp.status === 204) return null; // Respuesta correcta sin contenido.

  let data = null; // Almacena el cuerpo de la respuesta.

  try {

    data = await resp.json(); // Convierte el JSON recibido en un objeto JavaScript.

  } catch (e) { /* sin cuerpo JSON */ }

  if (!resp.ok) { // Comprueba si el estado HTTP está fuera del rango 200-299.

    // Cuerpo de error común: { timestamp, status, error, message, path }

    throw new ApiError(
      (data && data.message) || `Error ${resp.status}`,
      resp.status
    ); // Lanza el mensaje del backend o un mensaje genérico.
  }

  return data; // Devuelve los datos al módulo que realizó la petición.
}


// ==================================================
// 3. CONSTRUCCIÓN DE PARÁMETROS DE CONSULTA
// ==================================================

function qs(params) {

  const p = new URLSearchParams(); // Facilita la construcción de parámetros URL.

  Object.entries(params || {}).forEach(([k, v]) => {

    if (v !== undefined && v !== null && String(v).trim() !== '') p.set(k, v);

    // Solo añade parámetros que tengan un valor válido y no vacío.
  });

  const s = p.toString(); // Convierte los parámetros en una cadena.

  return s ? `?${s}` : ''; // Añade ? únicamente si existen parámetros.
}


// ==================================================
// 4. CLIENTES
// ==================================================

export const listarClientes = (filtros) => request('GET', '/clientes' + qs(filtros)); // Lista y filtra clientes.

export const obtenerCliente = (id) => request('GET', `/clientes/${id}`); // Busca un cliente por ID.

export const crearCliente = (c) => request('POST', '/clientes', c); // Crea un cliente.

export const actualizarCliente = (id, c) => request('PUT', `/clientes/${id}`, c); // Actualiza un cliente.

export const bajaCliente = (id) => request('DELETE', `/clientes/${id}`); // Solicita la baja lógica.

export const resumenCliente = (id) => request('GET', `/clientes/${id}/resumen`); // Obtiene la ficha 360.


// ==================================================
// 5. CONTACTOS
// ==================================================

export const listarContactos = (clienteId) => request('GET', `/clientes/${clienteId}/contactos`);

export const crearContacto = (clienteId, c) => request('POST', `/clientes/${clienteId}/contactos`, c);

export const actualizarContacto = (id, c) => request('PUT', `/contactos/${id}`, c);

export const borrarContacto = (id) => request('DELETE', `/contactos/${id}`);


// ==================================================
// 6. OPORTUNIDADES COMERCIALES
// ==================================================

export const listarOportunidades = (filtros) => request('GET', '/oportunidades' + qs(filtros));

export const crearOportunidad = (o) => request('POST', '/oportunidades', o);

export const cambiarEtapa = (id, etapa) => request('PATCH', `/oportunidades/${id}/etapa`, { etapa });


// ==================================================
// 7. INTERACCIONES
// ==================================================

export const crearInteraccion = (clienteId, i) => request('POST', `/clientes/${clienteId}/interacciones`, i);


// ==================================================
// 8. COMERCIALES Y ESTADÍSTICAS (APARTADO D)
// ==================================================

export const listarComerciales = () => request('GET', '/comerciales'); // Consulta los comerciales de RRHH.

export const obtenerEstadisticas = () => request('GET', '/estadisticas'); // Obtiene los datos del Dashboard.
