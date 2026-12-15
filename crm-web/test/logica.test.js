import test from 'node:test'; // Ejecutor de pruebas de Node.js.
import assert from 'node:assert/strict'; // Comprobación de resultados.

import {
    calcularTasaConversion,
    validarComercialId,
    validarComercial,
    formatoKpi,
    serie,
    filtrarPipeline
} from '../js/logica.js';


// ==================================================
// 1. PRUEBAS DE LA TASA DE CONVERSIÓN
// ==================================================

test('CONV01 - Sin oportunidades cerradas', () => {
    assert.equal(calcularTasaConversion(0, 0), 0);
});

test('CONV02 - Ninguna oportunidad ganada', () => {
    assert.equal(calcularTasaConversion(0, 1), 0);
});

test('CONV03 - Todas las oportunidades ganadas', () => {
    assert.equal(calcularTasaConversion(1, 0), 100);
});

test('CONV04 - Conversión del 50 por ciento', () => {
    assert.equal(calcularTasaConversion(1, 1), 50);
});

test('CONV05 - Redondeo a 33,33 por ciento', () => {
    assert.equal(calcularTasaConversion(1, 2), 33.33);
});

test('CONV06 - Redondeo a 66,67 por ciento', () => {
    assert.equal(calcularTasaConversion(2, 1), 66.67);
});

test('CONV07 - Vecino del límite inferior', () => {
    assert.equal(calcularTasaConversion(1, 99), 1);
});

test('CONV08 - Vecino del límite superior', () => {
    assert.equal(calcularTasaConversion(99, 1), 99);
});

test('CONV09 - Ganadas negativas', () => {
    assert.throws(() => calcularTasaConversion(-1, 1), RangeError);
});

test('CONV10 - Perdidas negativas', () => {
    assert.throws(() => calcularTasaConversion(1, -1), RangeError);
});

test('CONV11 - Cantidad decimal', () => {
    assert.throws(() => calcularTasaConversion(1.5, 1), TypeError);
});

test('CONV12 - Cantidad no numérica', () => {
    assert.throws(() => calcularTasaConversion('abc', 1), TypeError);
});

test('CONV13 - Total fuera del rango seguro', () => {
    assert.throws(
        () => calcularTasaConversion(Number.MAX_SAFE_INTEGER, 1),
        RangeError
    );
});


// ==================================================
// 2. DATOS SIMULADOS DE RRHH
// ==================================================

const lucia = { id: 2, rol: 'COMERCIAL', activo: true };
const diego = { id: 3, rol: 'COMERCIAL', activo: true };
const marta = { id: 1, rol: 'DIRECCION', activo: true };
const andres = { id: 4, rol: 'ALMACEN', activo: true };


// ==================================================
// 3. PRUEBAS DE VALIDACIÓN COMERCIAL
// ==================================================

test('COM01 - Comercial ID 2 válido', () => {
    assert.deepEqual(
        validarComercial(2, lucia),
        { valido: true, status: null }
    );
});

test('COM02 - Comercial ID 3 válido', () => {
    assert.equal(validarComercial(3, diego).valido, true);
});

test('COM03 - Empleado de dirección', () => {
    assert.equal(validarComercial(1, marta).status, 409);
});

test('COM04 - Empleado de almacén', () => {
    assert.equal(validarComercial(4, andres).status, 409);
});

test('COM05 - Identificador cero', () => {
    assert.equal(validarComercial(0, null).status, 400);
});

test('COM06 - Empleado ID 7 inexistente', () => {
    assert.equal(validarComercial(7, null).status, 404);
});

test('COM07 - Identificador negativo', () => {
    assert.equal(validarComercial(-1, null).status, 400);
});

test('COM08 - Identificador decimal', () => {
    assert.equal(validarComercialId(2.5), false);
});

test('COM09 - Identificador no numérico', () => {
    assert.equal(validarComercial('abc', null).status, 400);
});

test('COM10 - Empleado ID 99999 inexistente', () => {
    assert.equal(validarComercial(99999, null).status, 404);
});

test('COM13 - Comercial inactivo', () => {
    const empleado = { id: 2, rol: 'COMERCIAL', activo: false };
    assert.equal(validarComercial(2, empleado).status, 409);
});

test('COM14 - Comercial opcional', () => {
    assert.deepEqual(
        validarComercial(null, null),
        { valido: true, status: null }
    );
});

test('COM15 - Primer identificador positivo', () => {
    assert.equal(validarComercialId(1), true);
    assert.equal(validarComercial(1, marta).status, 409);
});

test('COM16 - Identificador distinto al empleado recibido', () => {
    assert.equal(validarComercial(3, lucia).status, 404);
});

test('COM17 - Rol comercial en minúsculas', () => {
    const empleado = { id: 2, rol: 'comercial', activo: true };
    assert.equal(validarComercial(2, empleado).valido, true);
});


// ==================================================
// 4. PRUEBAS DEL FORMATO KPI
// ==================================================

test('KPI01 - Formato monetario', () => {
    const resultado = formatoKpi({ valor: 1500, unidad: '€' });
    assert.match(resultado, /1500,00\s*€/);
});

test('KPI02 - Formato de porcentaje', () => {
    assert.equal(formatoKpi({ valor: 33.33, unidad: '%' }), '33,33 %');
});

test('KPI03 - Formato numérico', () => {
    assert.equal(formatoKpi({ valor: 5, unidad: '' }), '5');
});

test('KPI04 - Importe monetario nulo', () => {
    assert.match(formatoKpi({ valor: null, unidad: '€' }), /0,00\s*€/);
});


// ==================================================
// 5. PRUEBAS DE SERIES Y PIPELINE
// ==================================================

test('SERIE01 - Serie existente', () => {

    const puntos = [{ etiqueta: 'ACTIVO', valor: 3 }];

    const stats = {
        series: [{ nombre: 'clientesPorEstado', puntos }]
    };

    assert.deepEqual(serie(stats, 'clientesPorEstado'), puntos);
});

test('SERIE02 - Serie inexistente', () => {
    assert.deepEqual(serie({ series: [] }, 'desconocida'), []);
});

test('DASH01 - Excluir oportunidades perdidas', () => {

    const puntos = [
        { etiqueta: 'PROSPECCION', valor: 1000 },
        { etiqueta: 'GANADA', valor: 5000 },
        { etiqueta: 'PERDIDA', valor: 2000 }
    ];

    assert.deepEqual(filtrarPipeline(puntos), [
        { etiqueta: 'PROSPECCION', valor: 1000 },
        { etiqueta: 'GANADA', valor: 5000 }
    ]);

    assert.equal(puntos.length, 3); // Comprueba que no modifica el array original.
});
