import { mkdirSync, readFileSync } from 'node:fs'; // Gestión de archivos.
import { resolve, dirname } from 'node:path'; // Gestión de rutas.
import { fileURLToPath } from 'node:url'; // Conversión de URL a ruta.
import { spawnSync } from 'node:child_process'; // Ejecución de procesos.


// ==================================================
// 1. CONFIGURACIÓN DE RUTAS
// ==================================================

const directorio = dirname(fileURLToPath(import.meta.url));

const raiz = resolve(directorio, '..'); // Raíz del proyecto.

const frontend = resolve(raiz, 'crm-web');

const informes = resolve(raiz, 'informes');

const cobertura = resolve(informes, 'cobertura');

const junit = resolve(informes, 'junit.xml');

const rutaUmbrales = resolve(raiz, 'rendimiento', 'umbrales.json');

const c8 = resolve(frontend, 'node_modules', 'c8', 'bin', 'c8.js');


// ==================================================
// 2. CREACIÓN DE DIRECTORIOS
// ==================================================

mkdirSync(informes, { recursive: true });

mkdirSync(cobertura, { recursive: true });


// ==================================================
// 3. LECTURA DEL UMBRAL DE COBERTURA
// ==================================================

const umbrales = JSON.parse(
    readFileSync(rutaUmbrales, 'utf8')
);

const minimo = umbrales.cobertura.lineasMinPct;

console.log('======================================');
console.log(' PRUEBAS AUTOMATIZADAS DEL CRM');
console.log('======================================');
console.log(`Cobertura mínima exigida: ${minimo}%`);


// ==================================================
// 4. EJECUCIÓN DE PRUEBAS E INFORMES
// ==================================================

const resultado = spawnSync(process.execPath, [

    c8,

    '--all',

    '--include=js/logica.js',

    '--include=js/api.js',

    '--reporter=text',

    '--reporter=lcov',

    '--reporter=html',

    `--reports-dir=${cobertura}`,

    '--check-coverage',

    `--lines=${minimo}`,

    process.execPath,

    '--test',

    '--experimental-test-coverage',

    '--test-reporter=spec',

    '--test-reporter-destination=stdout',

    '--test-reporter=junit',

    `--test-reporter-destination=${junit}`

], {

    cwd: frontend, // Ejecuta las pruebas desde crm-web.

    stdio: 'inherit' // Muestra los resultados en CMD.

});


// ==================================================
// 5. COMPROBACIÓN DEL RESULTADO
// ==================================================

if (resultado.error) {

    console.error(resultado.error.message);

    process.exit(1); // Error al ejecutar el proceso.
}

console.log('\n======================================');

if (resultado.status === 0) {

    console.log('RESULTADO: CORRECTO');

} else {

    console.error('RESULTADO: INCORRECTO');
}

console.log('======================================');

console.log(`Informe JUnit: ${junit}`);

console.log(`Informe HTML: ${resolve(cobertura, 'index.html')}`);

console.log(`Informe LCOV: ${resolve(cobertura, 'lcov.info')}`);

process.exit(resultado.status ?? 1);
