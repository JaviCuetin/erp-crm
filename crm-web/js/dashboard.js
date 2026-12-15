// ==================================================
// 1. IMPORTACIÓN DE MÓDULOS
// ==================================================

import { obtenerEstadisticas } from './api.js'; // Consulta la API REST.
import { montarLayout, esc, ETAPA_LABEL } from './ui.js'; // Utilidades comunes.
import { formatoKpi, serie, filtrarPipeline } from './logica.js'; // Funciones puras probadas.

montarLayout('dashboard'); // Genera el menú del Dashboard.


// ==================================================
// 2. VARIABLES GLOBALES DEL MÓDULO
// ==================================================

const colores = [
  '#1f4e79',
  '#e07b00',
  '#1e8e4f',
  '#8e44ad',
  '#c0392b',
  '#7f8c8d',
  '#2e86c1'
]; // Colores de los gráficos.

const charts = {}; // Almacena las instancias de Chart.js.


// ==================================================
// 3. CREAR Y ACTUALIZAR GRÁFICOS
// ==================================================

function dibujar(id, config) {

  if (charts[id]) charts[id].destroy(); // Destruye el gráfico anterior.

  charts[id] = new Chart(document.getElementById(id), config); // Crea el nuevo gráfico.
}


// ==================================================
// 4. CARGAR LOS DATOS DEL DASHBOARD
// ==================================================

async function cargar() {

  const aviso = document.getElementById('aviso'); // Contenedor de avisos.

  aviso.innerHTML = ''; // Elimina los avisos anteriores.

  try {

    const stats = await obtenerEstadisticas(); // Obtiene las estadísticas del backend.


    // ----------------------------------------------
    // 4.1. GENERAR LAS TARJETAS KPI
    // ----------------------------------------------

    document.getElementById('kpis').innerHTML = stats.kpis.map((k) =>
      `<div class="kpi"><div class="valor">${esc(formatoKpi(k))}</div><div class="etiqueta">${esc(k.etiqueta)}</div></div>`).join('');

    // map() transforma cada KPI en una tarjeta HTML.
    // formatoKpi() aplica el formato desde logica.js.
    // esc() convierte caracteres especiales en entidades HTML.
    // join('') une todas las tarjetas.


    // ----------------------------------------------
    // 4.2. GRÁFICO DEL PIPELINE COMERCIAL
    // ----------------------------------------------

    const pipe = filtrarPipeline(
      serie(stats, 'pipelinePorEtapa')
    ); // Obtiene la serie y excluye las oportunidades perdidas.

    dibujar('chartPipeline', {

      type: 'bar', // Gráfico de barras.

      data: {

        labels: pipe.map((p) => ETAPA_LABEL[p.etiqueta] || p.etiqueta),

        datasets: [{
          label: 'Valor (€)',
          data: pipe.map((p) => p.valor), // Importes de cada etapa.
          backgroundColor: colores
        }],
      },

      options: {
        indexAxis: 'y', // Barras horizontales.
        plugins: { legend: { display: false } },
        maintainAspectRatio: false
      },
    });


    // ----------------------------------------------
    // 4.3. GRÁFICO DE CLIENTES POR ESTADO
    // ----------------------------------------------

    const estado = serie(stats, 'clientesPorEstado'); // Obtiene la serie de estados.

    dibujar('chartEstado', {

      type: 'doughnut', // Gráfico circular de anillo.

      data: {

        labels: estado.map((p) => p.etiqueta),

        datasets: [{
          data: estado.map((p) => p.valor),
          backgroundColor: ['#e0a100', '#1e8e4f', '#c0392b']
        }]
      },

      options: {
        maintainAspectRatio: false
      },
    });


    // ----------------------------------------------
    // 4.4. GRÁFICO DE CLIENTES POR PROVINCIA
    // ----------------------------------------------

    const prov = serie(stats, 'clientesPorProvincia'); // Obtiene la serie de provincias.

    dibujar('chartProvincia', {

      type: 'bar', // Gráfico de barras verticales.

      data: {

        labels: prov.map((p) => p.etiqueta),

        datasets: [{
          label: 'Clientes',
          data: prov.map((p) => p.valor),
          backgroundColor: '#1f4e79'
        }]
      },

      options: {
        plugins: { legend: { display: false } },

        scales: {
          y: {
            beginAtZero: true,
            ticks: { precision: 0 }
          }
        },

        maintainAspectRatio: false
      },
    });


  } catch (e) {

    aviso.innerHTML = `<div class="banner banner-error">${esc(e.message)}</div>`;

    // Muestra un aviso si falla la petición o la representación.
  }
}


// ==================================================
// 5. EVENTOS E INICIALIZACIÓN
// ==================================================

document.getElementById('recargar').addEventListener('click', cargar); // Botón Actualizar.

cargar(); // Carga inicial del Dashboard.
