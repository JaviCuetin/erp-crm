// ==================================================
// 1. IMPORTACIÓN DE MÓDULOS
// ==================================================

import { obtenerEstadisticas } from './api.js'; // Consulta las estadísticas del backend.
import { montarLayout, esc, fmtEuro, ETAPA_LABEL } from './ui.js'; // Utilidades comunes.

montarLayout('dashboard'); // Genera el menú y marca el Dashboard como página activa.


// ==================================================
// 2. VARIABLES GLOBALES DEL MÓDULO
// ==================================================

const colores = ['#1f4e79', '#e07b00', '#1e8e4f', '#8e44ad', '#c0392b', '#7f8c8d', '#2e86c1']; // Colores de los gráficos.

const charts = {}; // Objeto que almacena las instancias de Chart.js.


// ==================================================
// 3. FORMATEAR LOS INDICADORES KPI
// ==================================================

function formatoKpi(k) {

  if (k.unidad === '€') return fmtEuro(k.valor); // Formato monetario.

  if (k.unidad === '%') return `${Number(k.valor).toLocaleString('es-ES')} %`; // Formato porcentaje.

  return Number(k.valor).toLocaleString('es-ES'); // Formato numérico español.
}


// ==================================================
// 4. CREAR Y ACTUALIZAR GRÁFICOS
// ==================================================

function dibujar(id, config) {

  if (charts[id]) charts[id].destroy(); // Destruye el gráfico anterior si existe.

  charts[id] = new Chart(document.getElementById(id), config); // Crea y almacena el nuevo gráfico.
}


// ==================================================
// 5. BUSCAR UNA SERIE DE DATOS
// ==================================================

function serie(stats, nombre) {

  return (stats.series.find((s) => s.nombre === nombre) || { puntos: [] }).puntos;

  // Busca la serie por su nombre.
  // Si no existe, devuelve un array vacío.
}


// ==================================================
// 6. CARGAR LOS DATOS DEL DASHBOARD
// ==================================================

async function cargar() {

  const aviso = document.getElementById('aviso'); // Localiza el contenedor de avisos.

  aviso.innerHTML = ''; // Elimina los avisos anteriores.

  try {

    const stats = await obtenerEstadisticas(); // Espera la respuesta de la API REST.


    // ----------------------------------------------
    // 6.1. GENERAR LAS TARJETAS KPI
    // ----------------------------------------------

    document.getElementById('kpis').innerHTML = stats.kpis.map((k) =>
      `<div class="kpi"><div class="valor">${esc(formatoKpi(k))}</div><div class="etiqueta">${esc(k.etiqueta)}</div></div>`).join('');

    // map() transforma cada KPI en una tarjeta HTML.
    // formatoKpi() aplica el formato correspondiente.
    // esc() convierte caracteres especiales en entidades HTML.
    // join('') une todas las tarjetas.


    // ----------------------------------------------
    // 6.2. GRÁFICO DEL PIPELINE COMERCIAL
    // ----------------------------------------------

    // Las oportunidades perdidas salen del embudo (la API las sigue enviando).
    const pipe = serie(stats, 'pipelinePorEtapa').filter((p) => p.etiqueta !== 'PERDIDA'); // Obtiene y filtra los datos del pipeline.

    dibujar('chartPipeline', {

      type: 'bar', // Gráfico de barras.

      data: {

        labels: pipe.map((p) => ETAPA_LABEL[p.etiqueta] || p.etiqueta), // Etiquetas de las etapas.

        datasets: [{
          label: 'Valor (€)',
          data: pipe.map((p) => p.valor), // Importes de cada etapa.
          backgroundColor: colores // Colores de las barras.
        }],
      },

      options: {
        indexAxis: 'y', // Convierte las barras en horizontales.
        plugins: { legend: { display: false } }, // Oculta la leyenda.
        maintainAspectRatio: false // Permite adaptar el gráfico al contenedor.
      },
    });


    // ----------------------------------------------
    // 6.3. GRÁFICO DE CLIENTES POR ESTADO
    // ----------------------------------------------

    const estado = serie(stats, 'clientesPorEstado'); // Obtiene los clientes por estado.

    dibujar('chartEstado', {

      type: 'doughnut', // Gráfico circular de anillo.

      data: {

        labels: estado.map((p) => p.etiqueta), // LEAD, ACTIVO e INACTIVO.

        datasets: [{
          data: estado.map((p) => p.valor), // Número de clientes por estado.
          backgroundColor: ['#e0a100', '#1e8e4f', '#c0392b'] // Amarillo, verde y rojo.
        }]
      },

      options: {
        maintainAspectRatio: false
      },
    });


    // ----------------------------------------------
    // 6.4. GRÁFICO DE CLIENTES POR PROVINCIA
    // ----------------------------------------------

    const prov = serie(stats, 'clientesPorProvincia'); // Obtiene los clientes por provincia.

    dibujar('chartProvincia', {

      type: 'bar', // Gráfico de barras verticales.

      data: {

        labels: prov.map((p) => p.etiqueta), // Nombres de las provincias.

        datasets: [{
          label: 'Clientes',
          data: prov.map((p) => p.valor), // Número de clientes por provincia.
          backgroundColor: '#1f4e79'
        }]
      },

      options: {
        plugins: { legend: { display: false } },

        scales: {
          y: {
            beginAtZero: true, // El eje vertical comienza en cero.
            ticks: { precision: 0 } // Evita mostrar marcas decimales.
          }
        },

        maintainAspectRatio: false
      },
    });


  } catch (e) {

    aviso.innerHTML = `<div class="banner banner-error">${esc(e.message)}</div>`;

    // Muestra un aviso si falla la petición o la representación de los datos.
  }
}


// ==================================================
// 7. EVENTOS E INICIALIZACIÓN
// ==================================================

document.getElementById('recargar').addEventListener('click', cargar); // Ejecuta cargar() al pulsar Actualizar.

cargar(); // Ejecuta la carga inicial al abrir el Dashboard.