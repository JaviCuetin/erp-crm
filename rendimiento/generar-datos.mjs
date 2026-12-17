
import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// ==================================================
// 1. CONFIGURACIÓN
// ==================================================

const API_URL = 'http://localhost:18081/api'; // Exclusivamente el entorno aislado.

const directorio = path.dirname(fileURLToPath(import.meta.url));

const salida = path.resolve(directorio, '../informes/rendimiento');

const TOTAL_CLIENTES = 1000;

const TOTAL_CSV = 20000;

const letras = 'TRWAGMYFPDXBNJZSQVHLCKE';

const provincias = [
    'Salamanca',
    'Valladolid',
    'Palencia',
    'Burgos',
    'Avila'
];

// ==================================================
// 2. FUNCIONES AUXILIARES
// ==================================================

function generarNif(numero) {

    return `${numero}${letras[numero % 23]}`;
}

function generarCliente(numero, indice) {

    return {

        nif: generarNif(numero),

        razonSocial: `Cliente rendimiento ${indice}`,

        tipo: 'PARTICULAR',

        estado: indice % 2 === 0 ? 'ACTIVO' : 'LEAD',

        comercialId: indice % 2 === 0 ? 2 : 3,

        provincia: provincias[indice % provincias.length]
    };
}

async function consultarClientes() {

    const respuesta = await fetch(`${API_URL}/clientes`);

    if (!respuesta.ok) {

        throw new Error(`Error consultando clientes: ${respuesta.status}`);
    }

    return await respuesta.json();
}

async function crearCliente(cliente) {

    const respuesta = await fetch(`${API_URL}/clientes`, {

        method: 'POST',

        headers: {
            'Content-Type': 'application/json'
        },

        body: JSON.stringify(cliente)
    });

    if (respuesta.status !== 201) {

        throw new Error(
            `Error ${respuesta.status}: ${await respuesta.text()}`
        );
    }

    return await respuesta.json();
}

// ==================================================
// 3. GENERACIÓN DE CLIENTES INICIALES
// ==================================================

async function prepararDatos() {

    await mkdir(salida, { recursive: true });

    const clientes = await consultarClientes();

    const existentes = new Set(
        clientes.map(cliente => cliente.nif)
    );

    let creados = 0;

    let omitidos = 0;

    console.log(`Clientes existentes: ${clientes.length}`);

    console.log('Preparando volumen inicial de clientes...');

    for (let i = 0; i < TOTAL_CLIENTES; i++) {

        const cliente = generarCliente(70000000 + i, i);

        if (existentes.has(cliente.nif)) {

            omitidos++;

            continue;
        }

        await crearCliente(cliente);

        existentes.add(cliente.nif);

        creados++;

        if (creados % 100 === 0) {

            console.log(`Clientes creados: ${creados}`);
        }
    }

    console.log(`Nuevos clientes: ${creados}`);

    console.log(`Clientes ya existentes: ${omitidos}`);

    // ==================================================
    // 4. GENERACIÓN DEL CSV PARA JMETER
    // ==================================================

    const filas = [
        'nif,razonSocial,tipo,estado,comercialId,provincia'
    ];

    let numero = 80000000;

    let indice = 0;

    while (indice < TOTAL_CSV) {

        const cliente = generarCliente(numero, indice);

        numero++;

        if (existentes.has(cliente.nif)) {

            continue;
        }

        filas.push([

            cliente.nif,

            `Cliente JMeter ${cliente.nif}`,

            cliente.tipo,

            cliente.estado,

            cliente.comercialId,

            cliente.provincia

        ].join(','));

        indice++;
    }

    const archivo = path.join(salida, 'clientes.csv');

    await writeFile(
        archivo,
        filas.join('\n') + '\n',
        'utf8'
    );

    const finales = await consultarClientes();

    console.log('--------------------------------');

    console.log(`Clientes totales en BD: ${finales.length}`);

    console.log(`Registros preparados para JMeter: ${indice}`);

    console.log(`CSV generado: ${archivo}`);

    console.log('Preparacion completada correctamente.');
}

// ==================================================
// 5. EJECUCIÓN Y CONTROL DE ERRORES
// ==================================================

prepararDatos().catch(error => {

    console.error(error.message);

    process.exitCode = 1;
});
