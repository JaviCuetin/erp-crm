
const { test, expect } = require('@playwright/test');
const { randomInt } = require('node:crypto');

// ==================================================
// 1. GENERACIÓN DE DATOS DE PRUEBA
// ==================================================

const API_URL = process.env.API_URL
    || 'http://localhost:18081';

function generarNif() {

    const numero = randomInt(10000000, 100000000);

    const letras = 'TRWAGMYFPDXBNJZSQVHLCKE';

    return `${numero}${letras[numero % 23]}`;
}

function generarCliente(cambios = {}) {

    return {

        nif: generarNif(),

        razonSocial: 'Cliente automatizado Boni',

        tipo: 'PARTICULAR',

        estado: 'LEAD',

        comercialId: 2,

        ...cambios
    };
}

// Protección para evitar escrituras en el CRM original.
test.beforeEach(async ({ request }) => {

    expect(API_URL).toBe('http://localhost:18081');

    const respuesta = await request.get(
        `${API_URL}/actuator/health`
    );

    expect(respuesta.status()).toBe(200);

    expect((await respuesta.json()).status).toBe('UP');
});

// ==================================================
// 2. CICLO COMPLETO CRUD
// ==================================================

test('CRUD01-04 - Ciclo completo de un cliente', async ({ request }) => {

    const cliente = generarCliente();

    let id;

    try {

        // CREATE: crear un cliente.

        const creacion = await request.post(
            `${API_URL}/api/clientes`,
            { data: cliente }
        );

        expect(creacion.status()).toBe(201);

        const creado = await creacion.json();

        id = creado.id;

        expect(id).toBeGreaterThan(0);

        expect(creado.nif).toBe(cliente.nif);

        expect(creado.comercialId).toBe(2);

        expect(creado.estado).toBe('LEAD');

        // READ: consultar el cliente creado.

        const consulta = await request.get(
            `${API_URL}/api/clientes/${id}`
        );

        expect(consulta.status()).toBe(200);

        const consultado = await consulta.json();

        expect(consultado.id).toBe(id);

        expect(consultado.nif).toBe(cliente.nif);

        // UPDATE: modificar el cliente.

        const modificacion = await request.put(
            `${API_URL}/api/clientes/${id}`,
            {
                data: {
                    ...cliente,
                    razonSocial: 'Cliente actualizado Boni',
                    comercialId: 3
                }
            }
        );

        expect(modificacion.status()).toBe(200);

        const actualizado = await modificacion.json();

        expect(actualizado.razonSocial)
            .toBe('Cliente actualizado Boni');

        expect(actualizado.comercialId).toBe(3);

        // DELETE: realizar la baja lógica.

        const baja = await request.delete(
            `${API_URL}/api/clientes/${id}`
        );

        expect(baja.status()).toBe(204);

        // Comprobar que el cliente queda inactivo.

        const comprobacion = await request.get(
            `${API_URL}/api/clientes/${id}`
        );

        expect(comprobacion.status()).toBe(200);

        expect((await comprobacion.json()).estado)
            .toBe('INACTIVO');

    } finally {

        // Garantiza la baja lógica si falla una comprobación.

        if (id) {

            await request.delete(
                `${API_URL}/api/clientes/${id}`
            );
        }
    }
});

// ==================================================
// 3. CASOS INCORRECTOS HTTP 400
// ==================================================

const casosInvalidos = [

    {
        nombre: 'COM05 - Comercial ID cero',
        cambios: { comercialId: 0 }
    },

    {
        nombre: 'COM07 - Comercial ID negativo',
        cambios: { comercialId: -1 }
    },

    {
        nombre: 'COM09 - Comercial no numerico',
        cambios: { comercialId: 'abc' }
    },

    {
        nombre: 'CRUD06 - Razon social vacia',
        cambios: { razonSocial: '' }
    },

    {
        nombre: 'API06 - NIF incorrecto',
        cambios: { nif: '123' }
    }
];

for (const caso of casosInvalidos) {

    test(caso.nombre, async ({ request }) => {

        const respuesta = await request.post(
            `${API_URL}/api/clientes`,
            {
                data: generarCliente(caso.cambios)
            }
        );

        expect(respuesta.status()).toBe(400);

        const error = await respuesta.json();

        expect(error.status).toBe(400);

        expect(error.message).toBeTruthy();
    });
}

// ==================================================
// 4. VALIDACIÓN REAL DE COMERCIALES
// ==================================================

const comercialesInvalidos = [

    {
        nombre: 'COM03 - Empleado de direccion',
        comercialId: 1,
        estado: 409
    },

    {
        nombre: 'COM04 - Empleado de almacen',
        comercialId: 4,
        estado: 409
    },

    {
        nombre: 'COM06 - Comercial inexistente',
        comercialId: 7,
        estado: 404
    },

    {
        nombre: 'COM10 - Comercial fuera del listado',
        comercialId: 99999,
        estado: 404
    }
];

for (const caso of comercialesInvalidos) {

    test(caso.nombre, async ({ request }) => {

        const respuesta = await request.post(
            `${API_URL}/api/clientes`,
            {
                data: generarCliente({
                    comercialId: caso.comercialId
                })
            }
        );

        expect(respuesta.status()).toBe(caso.estado);

        const error = await respuesta.json();

        expect(error.status).toBe(caso.estado);

        expect(error.message).toBeTruthy();
    });
}

// ==================================================
// 5. CONFLICTO POR NIF DUPLICADO
// ==================================================

test('CRUD07 - Rechazar NIF duplicado', async ({ request }) => {

    const cliente = generarCliente();

    let id;

    try {

        const primera = await request.post(
            `${API_URL}/api/clientes`,
            { data: cliente }
        );

        expect(primera.status()).toBe(201);

        id = (await primera.json()).id;

        const segunda = await request.post(
            `${API_URL}/api/clientes`,
            { data: cliente }
        );

        expect(segunda.status()).toBe(409);

        const error = await segunda.json();

        expect(error.status).toBe(409);

        expect(error.message).toBeTruthy();

    } finally {

        if (id) {

            await request.delete(
                `${API_URL}/api/clientes/${id}`
            );
        }
    }
});

// ==================================================
// 6. CONCURRENCIA
// ==================================================

test('CONC01 - Dos altas simultaneas con el mismo NIF', async ({ request }) => {

    const cliente = generarCliente();

    const idsCreados = [];

    try {

        // Envía dos peticiones sin esperar a que termine la primera.

        const respuestas = await Promise.all([

            request.post(
                `${API_URL}/api/clientes`,
                { data: cliente }
            ),

            request.post(
                `${API_URL}/api/clientes`,
                { data: cliente }
            )
        ]);

        const estados = respuestas.map(
            respuesta => respuesta.status()
        );

        // Guarda los identificadores para la limpieza posterior.

        for (const respuesta of respuestas) {

            if (respuesta.status() === 201) {

                const datos = await respuesta.json();

                idsCreados.push(datos.id);
            }

            if (respuesta.status() === 409) {

                const error = await respuesta.json();

                expect(error.status).toBe(409);

                expect(error.message).toBeTruthy();
            }
        }

        // Una petición debe triunfar y la otra ser rechazada.

        expect(estados.sort((a, b) => a - b))
            .toEqual([201, 409]);

        expect(idsCreados).toHaveLength(1);

    } finally {

        for (const id of idsCreados) {

            await request.delete(
                `${API_URL}/api/clientes/${id}`
            );
        }
    }
});
