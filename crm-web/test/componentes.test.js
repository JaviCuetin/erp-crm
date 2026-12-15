
import test from 'node:test';
import assert from 'node:assert/strict';

import {
    ApiError,
    obtenerEstadisticas,
    listarComerciales,
    crearCliente,
    actualizarCliente
} from '../js/api.js';

import { API_BASE_URL } from '../js/config.js';

// ==================================================
// 1. SIMULACIÓN DE PETICIONES HTTP
// ==================================================

function simularFetch(t, status, datos) {

    return t.mock.method(globalThis, 'fetch', async () => {

        return new Response(JSON.stringify(datos), {
            status,
            headers: {
                'Content-Type': 'application/json'
            }
        });

    }); // Sustituye temporalmente fetch por una respuesta simulada.
}

// ==================================================
// 2. DATOS DE PRUEBA
// ==================================================

const cliente = {
    nif: '12345678Z',
    razonSocial: 'Cliente de prueba',
    tipo: 'PARTICULAR',
    comercialId: 2
};

// ==================================================
// 3. PRUEBAS DE COMPONENTES EXISTENTES
// ==================================================

test('COMP01 - Obtener estadísticas correctamente', async (t) => {

    const datos = {
        modulo: 'crm',
        kpis: [
            {
                clave: 'totalClientes',
                valor: 5
            }
        ],
        series: []
    };

    const mock = simularFetch(t, 200, datos);

    const resultado = await obtenerEstadisticas();

    assert.deepEqual(resultado, datos);
    assert.equal(mock.mock.callCount(), 1);

    const llamada = mock.mock.calls[0].arguments;

    assert.equal(llamada[0], API_BASE_URL + '/estadisticas');
    assert.equal(llamada[1].method, 'GET');
});

test('COMP02 - Backend no disponible', async (t) => {

    const mock = t.mock.method(globalThis, 'fetch', async () => {
        throw new TypeError('Failed to fetch');
    });

    await assert.rejects(obtenerEstadisticas(), (error) => {

        assert.ok(error instanceof ApiError);
        assert.equal(error.status, 0);
        assert.match(error.message, /No se puede conectar/);

        return true;
    });

    assert.equal(mock.mock.callCount(), 1);
});

test('COMP03 - Interpretar error HTTP 400', async (t) => {

    const mock = simularFetch(t, 400, {
        status: 400,
        message: 'El NIF no es válido'
    });

    await assert.rejects(
        crearCliente({
            ...cliente,
            nif: 'INVALIDO'
        }),
        (error) => {

            assert.ok(error instanceof ApiError);
            assert.equal(error.status, 400);
            assert.equal(error.message, 'El NIF no es válido');

            return true;
        }
    );

    assert.equal(mock.mock.callCount(), 1); // El error procede de la API simulada.
});

test('COM11 - Servicio RRHH devuelve HTTP 503', async (t) => {

    const mock = simularFetch(t, 503, {
        status: 503,
        message: 'Servicio RRHH no disponible'
    });

    await assert.rejects(listarComerciales(), (error) => {

        assert.equal(error.status, 503);
        assert.equal(error.message, 'Servicio RRHH no disponible');

        return true;
    });

    assert.equal(mock.mock.callCount(), 1);
});

test('COM12 - Obtener listado de comerciales', async (t) => {

    const comerciales = [
        { id: 2, nombre: 'Lucía Pardo Martín' },
        { id: 3, nombre: 'Diego Sanz Ortega' }
    ];

    const mock = simularFetch(t, 200, comerciales);

    const resultado = await listarComerciales();

    assert.deepEqual(resultado, comerciales);
    assert.equal(mock.mock.callCount(), 1);

    const llamada = mock.mock.calls[0].arguments;

    assert.equal(llamada[0], API_BASE_URL + '/comerciales');
    assert.equal(llamada[1].method, 'GET');
});

test('COMP04 - Error HTTP 500 sin cuerpo JSON', async (t) => {

    const mock = t.mock.method(globalThis, 'fetch', async () => {

        return new Response('Error interno', {
            status: 500
        });
    });

    await assert.rejects(obtenerEstadisticas(), (error) => {

        assert.equal(error.status, 500);
        assert.equal(error.message, 'Error 500');

        return true;
    });

    assert.equal(mock.mock.callCount(), 1);
});

// ==================================================
// 4. NUEVAS PRUEBAS: VALIDACIÓN ANTES DE FETCH
// ==================================================

test('COMP05 - Comercial ID cero sin petición HTTP', async (t) => {

    const mock = simularFetch(t, 201, { id: 100 });

    await assert.rejects(
        crearCliente({ ...cliente, comercialId: 0 }),
        (error) => {

            assert.ok(error instanceof ApiError);
            assert.equal(error.status, 400);
            assert.match(error.message, /entero positivo/);

            return true;
        }
    );

    assert.equal(mock.mock.callCount(), 0);
});

test('COMP06 - Comercial negativo sin petición HTTP', async (t) => {

    const mock = simularFetch(t, 201, { id: 100 });

    await assert.rejects(
        crearCliente({ ...cliente, comercialId: -1 }),
        { status: 400 }
    );

    assert.equal(mock.mock.callCount(), 0);
});

test('COMP07 - Comercial decimal sin petición HTTP', async (t) => {

    const mock = simularFetch(t, 201, { id: 100 });

    await assert.rejects(
        crearCliente({ ...cliente, comercialId: 2.5 }),
        { status: 400 }
    );

    assert.equal(mock.mock.callCount(), 0);
});

test('COMP08 - Comercial válido realiza POST', async (t) => {

    const mock = simularFetch(t, 201, {
        id: 100,
        ...cliente
    });

    const resultado = await crearCliente(cliente);

    assert.equal(resultado.id, 100);
    assert.equal(mock.mock.callCount(), 1);

    const llamada = mock.mock.calls[0].arguments;

    assert.equal(llamada[0], API_BASE_URL + '/clientes');
    assert.equal(llamada[1].method, 'POST');
    assert.equal(llamada[1].headers['Content-Type'], 'application/json');
    assert.deepEqual(JSON.parse(llamada[1].body), cliente);
});

test('COMP09 - Comercial opcional permite petición HTTP', async (t) => {

    const datos = {
        ...cliente,
        comercialId: null
    };

    const mock = simularFetch(t, 201, {
        id: 101,
        ...datos
    });

    const resultado = await crearCliente(datos);

    assert.equal(resultado.comercialId, null);
    assert.equal(mock.mock.callCount(), 1);

    const llamada = mock.mock.calls[0].arguments;

    assert.deepEqual(JSON.parse(llamada[1].body), datos);
});

test('COMP10 - Actualización inválida sin petición HTTP', async (t) => {

    const mock = simularFetch(t, 200, { id: 100 });

    await assert.rejects(
        actualizarCliente(100, {
            ...cliente,
            comercialId: -1
        }),
        { status: 400 }
    );

    assert.equal(mock.mock.callCount(), 0);
});

test('COMP11 - Actualización válida realiza PUT', async (t) => {

    const mock = simularFetch(t, 200, {
        id: 100,
        ...cliente
    });

    const resultado = await actualizarCliente(100, cliente);

    assert.equal(resultado.id, 100);
    assert.equal(mock.mock.callCount(), 1);

    const llamada = mock.mock.calls[0].arguments;

    assert.equal(llamada[0], API_BASE_URL + '/clientes/100');
    assert.equal(llamada[1].method, 'PUT');
    assert.deepEqual(JSON.parse(llamada[1].body), cliente);
});

test('COMP12 - Comercial omitido permite petición HTTP', async (t) => {

    const datos = {
        nif: '12345678Z',
        razonSocial: 'Cliente sin comercial',
        tipo: 'PARTICULAR'
    };

    const mock = simularFetch(t, 201, {
        id: 102,
        ...datos
    });

    const resultado = await crearCliente(datos);

    assert.equal(resultado.id, 102);
    assert.equal(mock.mock.callCount(), 1);

    const llamada = mock.mock.calls[0].arguments;

    assert.deepEqual(JSON.parse(llamada[1].body), datos);
});
