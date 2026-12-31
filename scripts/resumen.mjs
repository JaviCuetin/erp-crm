import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Rutas del proyecto.
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const informes = path.join(raiz, 'informes');

const leer = archivo => fs.readFileSync(path.join(informes, archivo), 'utf8');
const json = archivo => JSON.parse(leer(archivo));
const umbrales = JSON.parse(fs.readFileSync(
    path.join(raiz, 'rendimiento', 'umbrales.json'), 'utf8'
));

const filas = [];

// Registrar el resultado de cada comprobación.
function registrar(herramienta, prueba, resultado, umbral, cumple, enlace) {
    filas.push({ herramienta, prueba, resultado, umbral, cumple, enlace });
}

// Un informe ausente o incorrecto nunca se considera aprobado.
function comprobar(herramienta, enlace, fn) {
    try {
        fn();
    } catch (error) {
        registrar(herramienta, 'Lectura del informe',
            error.message, 'Informe válido', false, enlace);
    }
}

// ==================================================
// 1. JUNIT: PRUEBAS UNITARIAS Y PLAYWRIGHT
// ==================================================

function junit(herramienta, archivo, enlace) {
    comprobar(herramienta, enlace, () => {
        const xml = leer(archivo);

        if (!/<\/testsuites\s*>|<\/testsuite\s*>/.test(xml)) {
            throw new Error('Informe XML incompleto');
        }

        const casos = [...xml.matchAll(
            /<testcase\b[^>]*(?:\/>|>[\s\S]*?<\/testcase\s*>)/g
        )].map(m => m[0]);

        const total = casos.length;
        const fallos = casos.filter(c => /<(failure|error)\b/.test(c)).length;
        const omitidos = casos.filter(c => /<skipped\b/.test(c)).length;
        const correctos = total - fallos - omitidos;

        registrar(herramienta, 'Pruebas ejecutadas',
            `${correctos}/${total}; fallos: ${fallos}; omitidas: ${omitidos}`,
            'Todas superadas',
            total > 0 && fallos === 0 && omitidos === 0,
            enlace);
    });
}

junit('Node.js', 'junit.xml', 'junit.xml');

junit('Playwright', 'playwright/junit.xml',
    'playwright/html/index.html');

// ==================================================
// 2. COBERTURA LCOV
// ==================================================

comprobar('Cobertura', 'cobertura/index.html', () => {
    const lcov = leer('cobertura/lcov.info');

    const sumar = clave => [...lcov.matchAll(
        new RegExp(`^${clave}:(\\d+)`, 'gm')
    )].reduce((total, m) => total + Number(m[1]), 0);

    const totales = sumar('LF');
    const cubiertas = sumar('LH');

    if (!totales) throw new Error('No hay líneas evaluadas');

    const porcentaje = cubiertas / totales * 100;
    const minimo = umbrales.cobertura.lineasMinPct;

    registrar('c8 / LCOV', 'Cobertura de líneas',
        `${porcentaje.toFixed(2)} %`,
        `>= ${minimo} %`,
        porcentaje >= minimo,
        'cobertura/index.html');
});

// ==================================================
// 3. JMETER
// ==================================================

const escenarios = new Set(['punta']);
const carpetaRendimiento = path.join(informes, 'rendimiento');

if (fs.existsSync(carpetaRendimiento)) {
    for (const nombre of fs.readdirSync(carpetaRendimiento)) {
        const archivo = path.join(carpetaRendimiento,
            nombre, 'html', 'statistics.json');

        if (fs.existsSync(archivo) &&
            /^(normal|punta|piloto\d*|estres\d+)$/.test(nombre)) {
            escenarios.add(nombre);
        }
    }
}

for (const escenario of escenarios) {
    const enlace = `rendimiento/${escenario}/html/index.html`;

    comprobar('JMeter', enlace, () => {
        const datos = json(`rendimiento/${escenario}/html/statistics.json`);
        const limites = umbrales.jmeter;

        const evaluar = (nombre, valor, limite, minimo = false, unidad = '') => {
            const valido = Number.isFinite(valor);

            registrar('JMeter', `${escenario}: ${nombre}`,
                valido ? `${valor.toFixed(2)} ${unidad}` : 'Sin datos',
                `${minimo ? '>=' : '<='} ${limite} ${unidad}`,
                valido && (minimo ? valor >= limite : valor <= limite),
                enlace);
        };

        for (const [nombre, limite] of Object.entries(limites.peticiones)) {
            const dato = datos[nombre];

            evaluar(`${nombre} (p95)`,
                dato?.sampleCount > 0 ? dato.pct2ResTime : NaN,
                limite.p95MaxMs, false, 'ms');
        }

        if (!datos.Total?.sampleCount) {
            throw new Error('No existen muestras de JMeter');
        }

        evaluar('Errores', datos.Total.errorPct,
            limites.erroresMaxPct, false, '%');

        if (escenario === 'punta' || escenario.startsWith('estres')) {
            evaluar('Throughput', datos.Total.throughput,
                limites.rendimientoMinPeticionesSegundo, true, 'pet/s');
        }
    });
}

// ==================================================
// 4. SEGURIDAD OWASP ZAP
// ==================================================

for (const ambito of ['frontend', 'api']) {
    comprobar('OWASP ZAP', `zap/${ambito}.html`, () => {
        const datos = json(`zap/${ambito}.json`);

        if (!Array.isArray(datos.site) || !datos.site.length ||
            datos.site.some(s => !Array.isArray(s.alerts))) {
            throw new Error('Informe ZAP incompleto');
        }

        const alertas = datos.site.flatMap(s => s.alerts);

        if (alertas.some(a => ![0, 1, 2, 3].includes(Number(a.riskcode)))) {
            throw new Error('Nivel de riesgo ZAP desconocido');
        }

        const altas = alertas.filter(a => Number(a.riskcode) === 3);
        const medias = alertas.filter(a => Number(a.riskcode) === 2);

        // Excepción de Actuator documentada en el ejercicio 5.
        const noJustificadas = medias.filter(a =>
            !(ambito === 'api' && String(a.pluginid) === '40042'));

        const reglas = fs.readFileSync(path.join(
            raiz, 'pruebas', 'seguridad', 'zap-reglas.tsv'
        ), 'utf8');

        const bloqueantes = new Set(reglas.split(/\r?\n/)
            .map(l => l.split('\t'))
            .filter(c => c[1]?.trim() === 'FAIL')
            .map(c => c[0].trim()));

        const fallos = alertas.filter(a => bloqueantes.has(String(a.pluginid)));

        registrar('OWASP ZAP', `${ambito}: alertas altas`,
            altas.length, `<= ${umbrales.zap.alertasAltasMax}`,
            altas.length <= umbrales.zap.alertasAltasMax, `zap/${ambito}.html`);

        registrar('OWASP ZAP', `${ambito}: medias no justificadas`,
            noJustificadas.length,
            `<= ${umbrales.zap.alertasMediasNoJustificadasMax}`,
            noJustificadas.length <= umbrales.zap.alertasMediasNoJustificadasMax,
            `zap/${ambito}.html`);

        registrar('OWASP ZAP', `${ambito}: reglas bloqueantes`,
            fallos.length, '0', fallos.length === 0, `zap/${ambito}.html`);
    });
}

// ==================================================
// 5. LIGHTHOUSE
// ==================================================

comprobar('Lighthouse', 'lighthouse/manifest.json', () => {
    const manifest = json('lighthouse/manifest.json');

    const config = JSON.parse(fs.readFileSync(
        path.join(raiz, 'lighthouse', 'lighthouserc.json'), 'utf8'
    )).ci;

    const nombreArchivo = ruta => ruta.split(/[\\/]/).pop();

    for (const url of config.collect.url) {
        const entradas = manifest.filter(e => e.url === url);
        const enlace = entradas.length
            ? `lighthouse/${nombreArchivo(entradas[0].htmlPath)}`
            : 'lighthouse/manifest.json';

        registrar('Lighthouse', `${url}: ejecuciones`,
            entradas.length, config.collect.numberOfRuns,
            entradas.length === config.collect.numberOfRuns, enlace);

        if (!entradas.length) continue;

        const resultados = entradas.map(e =>
            json(`lighthouse/${nombreArchivo(e.jsonPath)}`));

        for (const [id, [, regla]] of Object.entries(config.assert.assertions)) {
            const numerico = regla.maxNumericValue !== undefined;
            const limite = numerico ? regla.maxNumericValue : regla.minScore;

            const aplicables = resultados.filter(r =>
                id.startsWith('categories:') ||
                r.audits?.[id]?.scoreDisplayMode !== 'notApplicable'
            );

            if (aplicables.length === 0) {
                registrar('Lighthouse', `${url}: ${id}`,
                    'No aplicable', 'No aplicable', null, enlace);
                continue;
            }

            const valores = aplicables.map(r =>
                id.startsWith('categories:')
                    ? r.categories[id.split(':')[1]]?.score
                    : r.audits[id]?.[numerico ? 'numericValue' : 'score']
            );

            if (!valores.every(Number.isFinite)) {
                registrar('Lighthouse', `${url}: ${id}`,
                    'Sin datos', limite, false, enlace);
                continue;
            }

            const ordenados = valores.sort((a, b) => a - b);
            const mitad = Math.floor(ordenados.length / 2);

            const valor = regla.aggregationMethod === 'median'
                ? (ordenados.length % 2
                    ? ordenados[mitad]
                    : (ordenados[mitad - 1] + ordenados[mitad]) / 2)
                : (numerico ? Math.max(...valores) : Math.min(...valores));

            const cumple = numerico ? valor <= limite : valor >= limite;

            registrar('Lighthouse', `${url}: ${id}`,
                valor.toFixed(3),
                `${numerico ? '<=' : '>='} ${limite}`,
                cumple, enlace);
        }
    }
});

// Resultado real del job anterior, cuando se ejecuta en GitHub Actions.
if (process.env.CI_RESULTADO) {
    registrar('GitHub Actions', 'Job de pruebas',
        process.env.CI_RESULTADO, 'success',
        process.env.CI_RESULTADO === 'success', '');
}

// ==================================================
// 6. CONCLUSIÓN GLOBAL
// ==================================================

const aprobadas = filas.filter(f => f.cumple === true).length;
const fallidas = filas.filter(f => f.cumple === false).length;
const noAplicables = filas.filter(f => f.cumple === null).length;

const correcto = aprobadas > 0 && fallidas === 0;

const resultado = correcto ? 'APROBADO' : 'NO APROBADO';
const fecha = new Date().toISOString();

const escape = valor => String(valor ?? '').replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const md = valor => String(valor ?? '')
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, ' ');

// ==================================================
// 7. GENERAR MARKDOWN
// ==================================================

const markdown = [
    '# Informe consolidado CRM',
    '',
    `**Resultado global: ${resultado}**`,
    '',
    `Fecha: ${fecha}`,
    '',
    `Comprobaciones: ${filas.length} | Aprobadas: ${aprobadas} | Fallidas: ${fallidas}`,
    '',
    '| Herramienta | Prueba | Resultado | Umbral | Cumple | Informe |',
    '|---|---|---|---|---|---|',
    ...filas.map(f => `| ${md(f.herramienta)} | ${md(f.prueba)} | ${md(f.resultado)} | ${md(f.umbral)} | ${f.cumple === null ? 'N/A' : f.cumple ? 'PASS' : 'FAIL'} | ${f.enlace ? `[Ver informe](${f.enlace})` : '-'} |`),
    ''
].join('\n');

fs.mkdirSync(informes, { recursive: true });

fs.writeFileSync(path.join(informes, 'resumen.md'), markdown);

// ==================================================
// 8. GENERAR HTML
// ==================================================

const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Informe consolidado CRM</title>
<style>
body { background:#101827; color:#f1f5f9; font-family:Arial; padding:24px; }
h1 { color:#67e8f9; }
table { width:100%; border-collapse:collapse; }
th,td { border-bottom:1px solid #334155; padding:10px; text-align:left; }
th { background:#24354a; color:#facc15; }
.ok { color:#86efac; font-weight:bold; }
.fail { color:#f87171; font-weight:bold; }
.na { color:#facc15; font-weight:bold; }
a { color:#93c5fd; }
</style>
</head>
<body>
<h1>Informe consolidado CRM</h1>
<h2 class="${correcto ? 'ok' : 'fail'}">${resultado}</h2>
<p>Fecha: ${fecha}</p>
<p>Comprobaciones: ${filas.length} | Aprobadas: ${aprobadas} | Fallidas: ${fallidas}</p>
<table>
<thead><tr>
<th>Herramienta</th><th>Prueba</th><th>Resultado</th>
<th>Umbral</th><th>Cumple</th><th>Informe</th>
</tr></thead>
<tbody>
${filas.map(f => `<tr>
<td>${escape(f.herramienta)}</td>
<td>${escape(f.prueba)}</td>
<td>${escape(f.resultado)}</td>
<td>${escape(f.umbral)}</td>
<td class="${f.cumple === null ? 'na' : f.cumple ? 'ok' : 'fail'}">${f.cumple ? 'PASS' : 'FAIL'}</td>
<td>${f.enlace ? `<a href="${escape(f.enlace)}">Ver informe</a>` : '-'}</td>
</tr>`).join('\n')}
</tbody>
</table>
</body>
</html>`;

fs.writeFileSync(path.join(informes, 'index.html'), html);

console.log('====================================');
console.log(`RESULTADO GLOBAL: ${resultado}`);
console.log(`Comprobaciones: ${filas.length}`);
console.log(`Aprobadas: ${aprobadas}`);
console.log(`Fallidas: ${fallidas} - No aplicables: ${noAplicables}`);
console.log('Informes: informes/index.html y resumen.md');
console.log('====================================');

process.exitCode = correcto ? 0 : 1;