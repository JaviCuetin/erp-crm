import { listarClientes, listarComerciales, bajaCliente } from './api.js';
import { montarLayout, esc, badge, toast, mostrarError, rellenarSelect } from './ui.js';

montarLayout('clientes');

const $ = (id) => document.getElementById(id);
let comerciales = new Map();

async function cargarComerciales() {
  try {
    const lista = await listarComerciales();
    comerciales = new Map(lista.map((c) => [c.id, c.nombre]));
    rellenarSelect($('comercial'), lista.map((c) => ({ value: c.id, label: c.nombre })), 'Todos');
  } catch (e) {
    // RRHH caído (503): el listado sigue funcionando, solo sin nombres de comercial.
    toast(e.message, 'warn');
  }
}

async function cargar() {
  try {
    const clientes = await listarClientes({
      q: $('q').value, estado: $('estado').value,
      provincia: $('provincia').value, comercialId: $('comercial').value,
    });
    $('tabla').innerHTML = clientes.length ? clientes.map((c) => `
      <tr>
        <td>${esc(c.nif)}</td>
        <td><a href="ficha.html?id=${c.id}"><strong>${esc(c.razonSocial)}</strong></a></td>
        <td>${esc(c.localidad || '—')}</td>
        <td>${esc(c.provincia || '—')}</td>
        <td>${esc(comerciales.get(c.comercialId) || (c.comercialId ? 'Id ' + c.comercialId : '—'))}</td>
        <td>${badge(c.estado)}</td>
        <td class="actions">
          <a class="btn btn-secondary btn-sm" href="ficha.html?id=${c.id}">Ficha 360</a>
          <a class="btn btn-secondary btn-sm" href="cliente-form.html?id=${c.id}">Editar</a>
          ${c.estado !== 'INACTIVO' ? `<button class="btn btn-danger btn-sm" data-baja="${c.id}" data-nombre="${esc(c.razonSocial)}">Baja</button>` : ''}
        </td>
      </tr>`).join('') : '<tr><td colspan="7" class="empty">No hay clientes que cumplan los filtros.</td></tr>';
  } catch (e) {
    $('tabla').innerHTML = `<tr><td colspan="7" class="empty">${esc(e.message)}</td></tr>`;
  }
}

$('tabla').addEventListener('click', async (ev) => {
  const btn = ev.target.closest('[data-baja]');
  if (!btn) return;
  if (!confirm(`¿Dar de baja a "${btn.dataset.nombre}"? Pasará a INACTIVO (no se borra).`)) return;
  try {
    await bajaCliente(btn.dataset.baja);
    toast('Cliente dado de baja');
    cargar();
  } catch (e) { mostrarError(e); }
});

let temporizador;
$('q').addEventListener('input', () => { clearTimeout(temporizador); temporizador = setTimeout(cargar, 300); });
['estado', 'provincia', 'comercial'].forEach((id) => $(id).addEventListener('change', cargar));
$('provincia').addEventListener('input', () => { clearTimeout(temporizador); temporizador = setTimeout(cargar, 300); });
$('limpiar').addEventListener('click', () => { $('filtros').reset(); cargar(); });

await cargarComerciales();
cargar();
