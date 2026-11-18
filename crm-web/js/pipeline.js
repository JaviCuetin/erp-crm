import { listarOportunidades, cambiarEtapa, crearOportunidad, listarClientes, listarComerciales } from './api.js';
import { montarLayout, esc, fmtEuro, fmtFecha, toast, mostrarError, rellenarSelect, ETAPAS, ETAPA_LABEL } from './ui.js';

montarLayout('pipeline');

const $ = (id) => document.getElementById(id);
let oportunidades = [];
let arrastrando = null;

function pintar() {
  $('board').innerHTML = ETAPAS.map((etapa) => {
    const col = oportunidades.filter((o) => o.etapa === etapa);
    const total = col.reduce((s, o) => s + Number(o.importeEstimado), 0);
    const cerrada = etapa === 'GANADA' || etapa === 'PERDIDA';
    return `
      <section class="column ${etapa.toLowerCase()}" data-etapa="${etapa}" aria-label="${ETAPA_LABEL[etapa]}">
        <header>${ETAPA_LABEL[etapa]} <small>${col.length}</small></header>
        <div class="total">${fmtEuro(total)}</div>
        ${col.map((o) => `
          <article class="opp ${cerrada ? 'cerrada' : ''}" draggable="${!cerrada}" data-id="${o.id}">
            <div class="t">${esc(o.titulo)}</div>
            <div class="c"><a href="ficha.html?id=${o.clienteId}">${esc(o.clienteNombre)}</a></div>
            <div class="i"><strong>${fmtEuro(o.importeEstimado)}</strong><span>${o.probabilidad} %</span></div>
            ${o.fechaCierrePrevista ? `<div class="c">Cierre: ${fmtFecha(o.fechaCierrePrevista)}</div>` : ''}
          </article>`).join('')}
      </section>`;
  }).join('');
}

async function cargar() {
  $('aviso').innerHTML = '';
  try {
    oportunidades = await listarOportunidades({ comercialId: $('filtroComercial').value });
    pintar();
  } catch (e) {
    $('aviso').innerHTML = `<div class="banner banner-error">${esc(e.message)}</div>`;
  }
}

// ---- Drag & drop (API nativa de HTML5) ----
const board = $('board');
board.addEventListener('dragstart', (ev) => {
  const card = ev.target.closest('.opp');
  if (!card || card.classList.contains('cerrada')) return;
  arrastrando = Number(card.dataset.id);
  card.classList.add('dragging');
  ev.dataTransfer.effectAllowed = 'move';
  ev.dataTransfer.setData('text/plain', String(arrastrando));
});
board.addEventListener('dragend', (ev) => {
  ev.target.closest?.('.opp')?.classList.remove('dragging');
  board.querySelectorAll('.column.over').forEach((c) => c.classList.remove('over'));
});
board.addEventListener('dragover', (ev) => {
  const col = ev.target.closest('.column');
  if (!col || arrastrando === null) return;
  ev.preventDefault(); // permite soltar
  board.querySelectorAll('.column.over').forEach((c) => c !== col && c.classList.remove('over'));
  col.classList.add('over');
});
board.addEventListener('drop', async (ev) => {
  const col = ev.target.closest('.column');
  if (!col || arrastrando === null) return;
  ev.preventDefault();
  col.classList.remove('over');
  const id = arrastrando;
  arrastrando = null;
  const o = oportunidades.find((x) => x.id === id);
  const destino = col.dataset.etapa;
  if (!o || o.etapa === destino) return;
  try {
    const r = await cambiarEtapa(id, destino);
    toast(`«${r.titulo}» → ${ETAPA_LABEL[r.etapa]}`);
    if (destino === 'GANADA') toast(`Cliente ${r.clienteNombre}: si era LEAD, ahora es ACTIVO`, 'ok');
  } catch (e) {
    mostrarError(e); // p. ej. 409 si la oportunidad ya estaba cerrada
  }
  cargar();
});

// ---- Nueva oportunidad ----
$('nueva').addEventListener('click', async () => {
  try {
    const clientes = (await listarClientes({})).filter((c) => c.estado !== 'INACTIVO');
    rellenarSelect($('cliente'), clientes.map((c) => ({ value: c.id, label: `${c.razonSocial} (${c.estado})` })));
    $('form').reset();
    $('dlg').showModal();
  } catch (e) { mostrarError(e); }
});
$('cancelar').addEventListener('click', () => $('dlg').close());
$('form').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  if (!$('form').checkValidity()) { $('form').reportValidity(); return; }
  try {
    await crearOportunidad({
      clienteId: Number($('cliente').value),
      titulo: $('titulo').value.trim(),
      importeEstimado: Number($('importe').value),
      fechaCierrePrevista: $('fecha').value || null,
      comercialId: $('comercial').value ? Number($('comercial').value) : null,
    });
    $('dlg').close();
    toast('Oportunidad creada en Prospección');
    cargar();
  } catch (e) { mostrarError(e); }
});

$('filtroComercial').addEventListener('change', cargar);

try {
  const comerciales = await listarComerciales();
  const ops = comerciales.map((c) => ({ value: c.id, label: c.nombre }));
  rellenarSelect($('filtroComercial'), ops, 'Todos los comerciales');
  rellenarSelect($('comercial'), ops, 'El del cliente');
} catch (e) {
  toast(e.message, 'warn'); // RRHH caído: el pipeline sigue funcionando
}
cargar();
