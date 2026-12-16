
const { test, expect } = require('@playwright/test');

// ==================================================
// 1. CONFIGURACIÓN DEL BACKEND DE PRUEBAS
// ==================================================

const API_URL = process.env.API_URL
    || 'http://localhost:18081';

// ==================================================
// 2. COMPROBAR LA CARGA DEL DASHBOARD
// ==================================================

test('DASH02 - Carga correcta del cuadro de mando', async ({ page }) => {

    const respuesta = page.waitForResponse(
        r => r.url() === `${API_URL}/api/estadisticas`
            && r.request().method() === 'GET'
    ); // Espera la petición real de estadísticas.

    await page.goto('/');

    const resultado = await respuesta;

    expect(resultado.status()).toBe(200);

    await expect(
        page.getByRole('heading', {
            name: 'Cuadro de mando',
            exact: true
        })
    ).toBeVisible();

    const indicadores = [
        'Clientes totales',
        'Clientes activos',
        'Leads',
        'Oportunidades abiertas',
        'Valor del pipeline',
        'Tasa de conversión'
    ];

    for (const indicador of indicadores) {

        await expect(
            page.getByText(indicador, { exact: true })
        ).toBeVisible();
    }

    await expect(
        page.getByRole('heading', {
            name: 'Embudo de ventas (valor por etapa)'
        })
    ).toBeVisible();

    await expect(
        page.getByRole('heading', {
            name: 'Clientes por estado'
        })
    ).toBeVisible();

    await expect(
        page.getByRole('heading', {
            name: 'Clientes por provincia'
        })
    ).toBeVisible();
});

// ==================================================
// 3. COMPROBAR LA ACTUALIZACIÓN DEL DASHBOARD
// ==================================================

test('DASH03 - Actualizar estadísticas mediante el botón', async ({ page }) => {

    const cargaInicial = page.waitForResponse(
        r => r.url() === `${API_URL}/api/estadisticas`
            && r.request().method() === 'GET'
    );

    await page.goto('/');

    expect((await cargaInicial).status()).toBe(200);

    await expect(
        page.getByText('Clientes totales', { exact: true })
    ).toBeVisible();

    const actualizacion = page.waitForResponse(
        r => r.url() === `${API_URL}/api/estadisticas`
            && r.request().method() === 'GET'
    ); // Espera una nueva petición al backend.

    await page.getByRole('button', {
        name: 'Actualizar',
        exact: true
    }).click();

    const respuesta = await actualizacion;

    expect(respuesta.status()).toBe(200);

    const datos = await respuesta.json();

    expect(datos.kpis).toHaveLength(6);

    await expect(
        page.getByText('Tasa de conversión', {
            exact: true
        })
    ).toBeVisible();
});

// ==================================================
// 4. COMPROBAR EL TRATAMIENTO DE ERRORES
// ==================================================

test('DASH04 - Mostrar aviso si falla el backend', async ({ page }) => {

    await page.route(
        '**/api/estadisticas',
        async route => {

            await route.abort('failed');

        }
    ); // Simula un fallo de conexión sin detener Docker.

    await page.goto('/');

    await expect(
        page.getByText(
            'No se puede conectar con el servicio CRM. Comprueba que está arrancado.',
            { exact: true }
        )
    ).toBeVisible();
});
