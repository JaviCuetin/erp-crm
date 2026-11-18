import { resumenCliente, crearInteraccion, listarComerciales } from './api.js';
import { montarLayout, esc, badge, fmtEuro, fmtFecha, fmtFechaHora, toast, mostrarError, param, ETAPA_LABEL } from './ui.js';

montarLayout('clientes');

const $ = (id) => document.getElementById(id);
const id = param('id');
let nombresComerciales = new Map();

function fila(celdas, vacio, cols) {
  return celdas.length ? celdas.join('') : `<tr><td colspan="${cols}" class="empty">${vacio}</td></tr>`;
}

// Pedidos y facturas llegan de Ventas tal cual; se muestran los campos habituales si existen.
function filaVentas(x) {
  const numero = x.numero ?? x.codigo ?? `#${x.id ?? ''}`;
  const total = x.total ?? x.totalConIva ?? x.importeTotal;
  return `<tr><td>${esc(numero)}</td><td>${fmtFecha(x.fecha ?? x.fechaEmision ?? x.fechaPedido)}</td>
    <td>${x.estado ? badge(x.estado) : '—'}</td><td>${total != null ? fmtEuro(total) : '—'}</td></tr>`;
}

function pintar(r) {
  const c = r.cliente;
  $('nombre').textContent = c.razonSocial;
  $('meta').innerHTML = `${esc(c.nif)} · ${esc(c.tipo)} · ${badge(c.estado)}`;
  $('editar').href = `cliente-form.html?id=${c.id}`;
  document.title = `CRM · ${c.razonSocial}`;

  $('avisos').innerHTML = (r.avisos || []).map((a) => `<div class="banner banner-warn">⚠ ${esc(a)}</div>`).join('');

  const dato = (k, v) => `<div><dt>${k}</dt><dd>${v || '—'}</dd></div>`;
  $('datos').innerHTML = [
    dato('Nombre comercial', esc(c.nombreComercial)), dato('Email', esc(c.email)), dato('Teléfono', esc(c.telefono)),
    dato('Dirección', esc(c.direccion)), dato('Localidad', esc(c.localidad)), dato('Provincia', esc(c.provincia)),
    dato('Código postal', esc(c.codigoPostal)),
    dato('Comercial', esc(nombresComerciales.get(c.comercialId) || (c.comercialId ? `Id ${c.comercialId}` : ''))),
    dato('Fecha de alta', fmtFecha(c.fechaAlta)),
  ].join('');

  $('contactos').innerHTML = fila(r.contactos.map((k) => `<tr><td>${esc(k.nombre)}</td><td>${esc(k.cargo || '—')}</td>
    <td>${esc(k.email || '—')}</td><td>${esc(k.telefono || '—')}</td><td>${k.principal ? '★' : ''}</td></tr>`),
    'Sin contactos.', 5);

  $('oportunidades').innerHTML = fila(r.oportunidades.map((o) => `<tr><td>${esc(o.titulo)}</td><td>${fmtEuro(o.importeEstimado)}</td>
    <td>${o.probabilidad} %</td><td>${badge(o.etapa).replace(o.etapa, ETAPA_LABEL[o.etapa])}</td><td>${fmtFecha(o.fechaCierrePrevista)}</td></tr>`),
    'Sin oportunidades.', 5);

  $('interacciones').innerHTML = r.interacciones.length ? r.interacciones.map((i) => `
    <li><div class="when">${fmtFechaHora(i.fecha)} · ${esc(i.tipo)}</div><strong>${esc(i.asunto)}</strong>
    ${i.descripcion ? `<div>${esc(i.descripcion)}</div>` : ''}</li>`).join('')
    : '<li class="empty">Sin interacciones registradas.</li>';

  const sinVentas = r.ventasDisponible ? 'Sin registros.' : 'No disponible: el servicio de Ventas no responde.';
  $('pedidos').innerHTML = fila(r.pedidos.map(filaVentas), sinVentas, 4);
  $('facturas').innerHTML = fila(r.facturas.map(filaVentas), sinVentas, 4);
}

async function cargar() {
  try {
    const r = await resumenCliente(id);
    $('contenido').hidden = false;
    pintar(r);
  } catch (e) {
    $('error').innerHTML = `<div class="banner banner-error">${esc(e.message)}</div>`;
  }
}

document.querySelector('.tabs').addEventListener('click', (ev) => {
  const b = ev.target.closest('button[data-tab]');
  if (!b) return;
  document.querySelectorAll('.tabs button').forEach((x) => x.classList.toggle('active', x === b));
  document.querySelectorAll('.tab-panel').forEach((p) => { p.hidden = p.id !== `tab-${b.dataset.tab}`; });
});

$('formInter').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  if (!$('formInter').checkValidity()) { $('formInter').reportValidity(); return; }
  try {
    await crearInteraccion(id, { tipo: $('iTipo').value, asunto: $('iAsunto').value.trim(), descripcion: $('iDesc').value.trim() || null });
    $('formInter').reset();
    toast('Interacción registrada');
    cargar();
  } catch (e) { mostrarError(e); }
});

if (!id) {
  $('error').innerHTML = '<div class="banner banner-error">Falta el parámetro id del cliente.</div>';
} else {
  try {
    nombresComerciales = new Map((await listarComerciales()).map((c) => [c.id, c.nombre]));
  } catch (e) { /* RRHH caído: se muestra el id */ }
  cargar();
}
