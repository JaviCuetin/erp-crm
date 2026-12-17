
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// ==================================================
// 1. CONFIGURACION
// ==================================================

const raiz = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '..'
);

const escenario = process.argv[2] || 'normal'; // Escenario recibido desde CMD.

const rutaUmbrales = process.argv[3]
    ? path.resolve(process.argv[3])
    : path.join(raiz, 'rendimiento', 'umbrales.json');

const rutaResultados = path.join(
    raiz,
    'informes',
    'rendimiento',
    escenario,
    'html',
    'statistics.json'
);

// ==================================================
// 2. COMPROBAR RESULTADOS
// ==================================================

async function comprobar() {

    const configuracion = JSON.parse(
        await readFile(rutaUmbrales, 'utf8')
    );

    const resultados = JSON.parse(
        await readFile(rutaResultados, 'utf8')
    );

    const umbrales = configuracion.jmeter;

    let fallos = 0;

    // Determina si el escenario exige throughput minimo.

    const exigeThroughput =
        escenario === 'punta' ||
        escenario.startsWith('estres');

    // Funcion reutilizable para evaluar cada umbral.

    function evaluar(nombre, valor, limite, minimo = false) {

        if (!Number.isFinite(valor) || !Number.isFinite(limite)) {

            console.error(`ERROR: dato incorrecto en ${nombre}`);

            fallos++;

            return;
        }

        const correcto = minimo
            ? valor >= limite
            : valor <= limite;

        const operador = minimo ? '>=' : '<=';

        console.log(
            `${correcto ? 'OK' : 'FALLO'} | ${nombre} | ` +
            `${valor.toFixed(2)} | Limite ${operador} ${limite}`
        );

        if (!correcto) {

            fallos++;
        }
    }

    console.log('====================================');

    console.log(`ESCENARIO: ${escenario.toUpperCase()}`);

    console.log('====================================');

    // ==================================================
    // 3. COMPROBAR CADA PETICION HTTP
    // ==================================================

    for (const [nombre, limites] of Object.entries(
        umbrales.peticiones
    )) {

        const datos = resultados[nombre];

        if (!datos || datos.sampleCount <= 0) {

            console.error(`FALLO: no hay muestras de ${nombre}`);

            fallos++;

            continue;
        }

        console.log(`\nPeticion: ${nombre}`);

        console.log(`Muestras: ${datos.sampleCount}`);

        console.log(`Media: ${datos.meanResTime} ms`);

        console.log(`Maximo: ${datos.maxResTime} ms`);

        console.log(`Errores: ${datos.errorPct} %`);

        evaluar(
            `${nombre} - p95 (ms)`,
            datos.pct2ResTime,
            limites.p95MaxMs
        );
    }

    // ==================================================
    // 4. RESULTADOS GLOBALES
    // ==================================================

    const total = resultados.Total;

    if (!total || total.sampleCount <= 0) {

        throw new Error('No existen resultados globales validos.');
    }

    console.log('\nRESULTADOS GLOBALES');

    console.log(`Peticiones: ${total.sampleCount}`);

    console.log(`Media global: ${total.meanResTime} ms`);

    evaluar(
        'Porcentaje de errores',
        total.errorPct,
        umbrales.erroresMaxPct
    );

    // El throughput minimo se exige en punta y estres.

    if (exigeThroughput) {

        evaluar(
            'Peticiones por segundo',
            total.throughput,
            umbrales.rendimientoMinPeticionesSegundo,
            true
        );

    } else {

        console.log(
            `Throughput observado: ${total.throughput.toFixed(2)} peticiones/s`
        );

        console.log(
            'Umbral minimo de throughput: NO APLICABLE.'
        );

        console.log(
            'Se exige desde el escenario de hora punta.'
        );
    }

    // ==================================================
    // 5. RESULTADO FINAL
    // ==================================================

    console.log('\n====================================');

    console.log(`Comprobaciones fallidas: ${fallos}`);

    console.log(
        fallos === 0
            ? 'RESULTADO: APROBADO'
            : 'RESULTADO: NO APROBADO'
    );

    console.log('====================================');

    process.exitCode = fallos === 0 ? 0 : 1;
}

// ==================================================
// 6. CONTROL DE ERRORES
// ==================================================

comprobar().catch(error => {

    console.error(error.message);

    process.exitCode = 1;
});
