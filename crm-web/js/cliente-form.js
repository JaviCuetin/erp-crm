import {
  obtenerCliente, crearCliente, actualizarCliente, listarComerciales,
  listarContactos, crearContacto, actualizarContacto, borrarContacto,
} from './api.js';
import { montarLayout, esc, toast, mostrarError, param, rellenarSelect } from './ui.js';

montarLayout('clientes');

const $ = (id) => document.getElementById(id);
const id = param('id');
const CAMPOS = ['nif', 'razonSocial', 'nombreComercial', 'tipo', 'estado', 'comercialId', 'email',
  'telefono', 'direccion', 'localidad', 'provincia', 'codigoPostal'];
let contactos = [];
let contactoEditando = null;

function mostrarErrorForm(msg) {
  $('error').innerHTML = msg ? `<div class="banner banner-error">${esc(msg)}</div>` : '';
  if (msg) window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function cargarComerciales() {
  try {
    const lista = await listarComerciales();
    rellenarSelect($('comercialId'), lista.map((c) => ({ value: c.id, label: c.nombre })), 'Sin asignar');
  } catch (e) {
    toast(e.message + ' No se puede asignar comercial ahora.', 'warn');
  }
}

function leerFormulario() {
  const d = {};
  CAMPOS.forEach((c) => { const v = $(c).value.trim(); d[c] = v === '' ? null : v; });
  d.comercialId = d.comercialId ? Number(d.comercialId) : null;
  if (!id) d.estado = null; // el alta siempre empieza como LEAD (lo decide el servidor)
  return d;
}

$('form').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  mostrarErrorForm('');
  if (!$('form').checkValidity()) { $('form').reportValidity(); return; }
  try {
    const datos = leerFormulario();
    if (id) {
      await actualizarCliente(id, datos);
      toast('Cliente actualizado');
    } else {
      const nuevo = await crearCliente(datos);
      toast('Cliente creado como LEAD');
      location.href = `cliente-form.html?id=${nuevo.id}`;
    }
  } catch (e) { mostrarErrorForm(e.message); }
});

// ---- Contactos ----
function pintarContactos() {
  $('contactos').innerHTML = contactos.length ? contactos.map((c) => `
    <tr><td>${esc(c.nombre)}</td><td>${esc(c.cargo || '—')}</td><td>${esc(c.email || '—')}</td>
    <td>${esc(c.telefono || '—')}</td><td>${c.principal ? '★' : ''}</td>
    <td class="actions"><button class="btn btn-secondary btn-sm" data-edit="${c.id}">Editar</button>
    <button class="btn btn-danger btn-sm" data-del="${c.id}">Borrar</button></td></tr>`).join('')
    : '<tr><td colspan="6" class="empty">Este cliente no tiene contactos.</td></tr>';
}

async function cargarContactos() {
  contactos = await listarContactos(id);
  pintarContactos();
}

function abrirContacto(c) {
  contactoEditando = c || null;
  $('tituloContacto').textContent = c ? 'Editar contacto' : 'Nuevo contacto';
  $('cNombre').value = c?.nombre || '';
  $('cCargo').value = c?.cargo || '';
  $('cEmail').value = c?.email || '';
  $('cTelefono').value = c?.telefono || '';
  $('cPrincipal').checked = !!c?.principal;
  $('dlgContacto').showModal();
}

$('nuevoContacto').addEventListener('click', () => abrirContacto());
$('cancelarContacto').addEventListener('click', () => $('dlgContacto').close());
$('contactos').addEventListener('click', async (ev) => {
  const ed = ev.target.closest('[data-edit]');
  const del = ev.target.closest('[data-del]');
  if (ed) abrirContacto(contactos.find((c) => c.id === Number(ed.dataset.edit)));
  if (del && confirm('¿Borrar este contacto?')) {
    try { await borrarContacto(del.dataset.del); toast('Contacto borrado'); await cargarContactos(); } catch (e) { mostrarError(e); }
  }
});
$('formContacto').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  if (!$('formContacto').checkValidity()) { $('formContacto').reportValidity(); return; }
  const datos = {
    nombre: $('cNombre').value.trim(), cargo: $('cCargo').value.trim() || null,
    email: $('cEmail').value.trim() || null, telefono: $('cTelefono').value.trim() || null,
    principal: $('cPrincipal').checked,
  };
  try {
    if (contactoEditando) await actualizarContacto(contactoEditando.id, datos);
    else await crearContacto(id, datos);
    $('dlgContacto').close();
    toast('Contacto guardado');
    await cargarContactos();
  } catch (e) { mostrarError(e); }
});

// ---- Arranque ----
await cargarComerciales();
if (id) {
  $('titulo').textContent = 'Editar cliente';
  try {
    const c = await obtenerCliente(id);
    const sel = $('comercialId');
    if (c.comercialId && ![...sel.options].some(o => o.value === String(c.comercialId))) {
      sel.add(new Option(`Comercial id ${c.comercialId}`, c.comercialId));
    }
    CAMPOS.forEach((k) => { $(k).value = c[k] ?? ''; });
    $('seccionContactos').hidden = false;
    await cargarContactos();
  } catch (e) { mostrarErrorForm(e.message); $('form').hidden = true; }
} else {
  $('estado').disabled = true; // el alta siempre es LEAD
}
