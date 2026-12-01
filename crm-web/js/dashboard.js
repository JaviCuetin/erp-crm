import { obtenerEstadisticas } from './api.js';
import { montarLayout, esc, fmtEuro, ETAPA_LABEL } from './ui.js';

montarLayout('dashboard');

const colores = ['#1f4e79', '#e07b00', '#1e8e4f', '#8e44ad', '#c0392b', '#7f8c8d', '#2e86c1'];
const charts = {};

function formatoKpi(k) {
  if (k.unidad === '€') return fmtEuro(k.valor);
  if (k.unidad === '%') return `${Number(k.valor).toLocaleString('es-ES')} %`;
  return Number(k.valor).toLocaleString('es-ES');
}

function dibujar(id, config) {
  if (charts[id]) charts[id].destroy();
  charts[id] = new Chart(document.getElementById(id), config);
}

function serie(stats, nombre) {
  return (stats.series.find((s) => s.nombre === nombre) || { puntos: [] }).puntos;
}

async function cargar() {
  const aviso = document.getElementById('aviso');
  aviso.innerHTML = '';
  try {
    const stats = await obtenerEstadisticas();
    document.getElementById('kpis').innerHTML = stats.kpis.map((k) =>
      `<div class="kpi"><div class="valor">${esc(formatoKpi(k))}</div><div class="etiqueta">${esc(k.etiqueta)}</div></div>`).join('');

    // Las oportunidades perdidas salen del embudo (la API las sigue enviando)
    const pipe = serie(stats, 'pipelinePorEtapa').filter((p) => p.etiqueta !== 'PERDIDA');
    dibujar('chartPipeline', {
      type: 'bar',
      data: {
        labels: pipe.map((p) => ETAPA_LABEL[p.etiqueta] || p.etiqueta),
        datasets: [{ label: 'Valor (€)', data: pipe.map((p) => p.valor), backgroundColor: colores }],
      },
      options: { indexAxis: 'y', plugins: { legend: { display: false } }, maintainAspectRatio: false },
    });

    const estado = serie(stats, 'clientesPorEstado');
    dibujar('chartEstado', {
      type: 'doughnut',
      data: { labels: estado.map((p) => p.etiqueta), datasets: [{ data: estado.map((p) => p.valor), backgroundColor: ['#e0a100', '#1e8e4f', '#c0392b'] }] },
      options: { maintainAspectRatio: false },
    });

    const prov = serie(stats, 'clientesPorProvincia');
    dibujar('chartProvincia', {
      type: 'bar',
      data: { labels: prov.map((p) => p.etiqueta), datasets: [{ label: 'Clientes', data: prov.map((p) => p.valor), backgroundColor: '#1f4e79' }] },
      options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }, maintainAspectRatio: false },
    });
  } catch (e) {
    aviso.innerHTML = `<div class="banner banner-error">${esc(e.message)}</div>`;
  }
}

document.getElementById('recargar').addEventListener('click', cargar);
cargar();
