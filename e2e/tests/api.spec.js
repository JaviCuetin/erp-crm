
const { test, expect } = require('@playwright/test');

// ==================================================
// 1. COMPROBAR DISPONIBILIDAD DEL BACKEND
// ==================================================

test('API00 - Backend disponible', async ({ request }) => {

    const respuesta = await request.get('/actuator/health');

    expect(respuesta.status()).toBe(200);

    const datos = await respuesta.json();

    expect(datos.status).toBe('UP');
});

// ==================================================
// 2. COMPROBAR ESTADÍSTICAS
// ==================================================

test('API01 - Obtener estadísticas del CRM', async ({ request }) => {

    const respuesta = await request.get('/api/estadisticas');

    expect(respuesta.status()).toBe(200);

    const datos = await respuesta.json();

    expect(datos.modulo).toBe('crm');

    expect(datos.kpis).toHaveLength(6);

    expect(datos.series).toHaveLength(3);

    const claves = datos.kpis.map(k => k.clave);

    expect(claves).toEqual(expect.arrayContaining([

        'totalClientes',
        'clientesActivos',
        'leads',
        'oportunidadesAbiertas',
        'valorPipeline',
        'tasaConversion'
    ]));
});

// ==================================================
// 3. VALIDAR COHERENCIA DE LOS KPI
// ==================================================

test('API02 - Coherencia de indicadores', async ({ request }) => {

    const respuesta = await request.get('/api/estadisticas');

    expect(respuesta.status()).toBe(200);

    const datos = await respuesta.json();

    const kpis = Object.fromEntries(
        datos.kpis.map(k => [k.clave, k.valor])
    );

    const estados = datos.series.find(
        s => s.nombre === 'clientesPorEstado'
    );

    expect(estados).toBeDefined();

    const total = estados.puntos.reduce(
        (suma, punto) => suma + punto.valor, 0
    );

    expect(kpis.totalClientes).toBe(total);

    expect(kpis.clientesActivos).toBeGreaterThanOrEqual(0);

    expect(kpis.valorPipeline).toBeGreaterThanOrEqual(0);

    expect(kpis.tasaConversion).toBeGreaterThanOrEqual(0);

    expect(kpis.tasaConversion).toBeLessThanOrEqual(100);
});

// ==================================================
// 4. COMPROBAR EL LISTADO DE COMERCIALES
// ==================================================

test('API03 - Obtener comerciales de RRHH', async ({ request }) => {

    const respuesta = await request.get('/api/comerciales');

    expect(respuesta.status()).toBe(200);

    const comerciales = await respuesta.json();

    expect(Array.isArray(comerciales)).toBe(true);

    const ids = comerciales.map(c => c.id);

    expect(ids.sort((a, b) => a - b)).toEqual([2, 3]);
});

// ==================================================
// 5. COMPROBAR ERROR 404
// ==================================================

test('API04 - Cliente inexistente', async ({ request }) => {

    const respuesta = await request.get('/api/clientes/999999999');

    expect(respuesta.status()).toBe(404);

    const error = await respuesta.json();

    expect(error.status).toBe(404);

    expect(error.message).toBeTruthy();

    expect(error.path).toBe('/api/clientes/999999999');
});

// ==================================================
// 6. COMPROBAR ERROR 400
// ==================================================

test('API05 - Identificador de cliente incorrecto', async ({ request }) => {

    const respuesta = await request.get('/api/clientes/abc');

    expect(respuesta.status()).toBe(400);

    const error = await respuesta.json();

    expect(error.status).toBe(400);

    expect(error.message).toBeTruthy();
});
