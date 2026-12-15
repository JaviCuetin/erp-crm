// ==================================================
// 1. CÁLCULO DE LA TASA DE CONVERSIÓN
// ==================================================

export function calcularTasaConversion(ganadas, perdidas) {

    if (!Number.isSafeInteger(ganadas) || !Number.isSafeInteger(perdidas)) {
        throw new TypeError('Las cantidades deben ser números enteros seguros');
    }

    if (ganadas < 0 || perdidas < 0) {
        throw new RangeError('Las cantidades no pueden ser negativas');
    }

    const total = ganadas + perdidas; // Total de oportunidades cerradas.

    if (!Number.isSafeInteger(total)) {
        throw new RangeError('El total supera el rango seguro');
    }

    if (total === 0) return 0; // Evita la división entre cero.

    return Math.round((ganadas / total) * 10000) / 100; // Porcentaje con dos decimales.
}


// ==================================================
// 2. VALIDACIÓN DEL IDENTIFICADOR COMERCIAL
// ==================================================

export function validarComercialId(id) {

    if (id === null) return true; // La asignación es opcional.

    return Number.isSafeInteger(id) && id > 0; // Debe ser un entero positivo.
}


// ==================================================
// 3. VALIDACIÓN DE LOS DATOS DEL EMPLEADO
// ==================================================

export function validarComercial(id, empleado) {

    if (!validarComercialId(id)) {
        return { valido: false, status: 400 }; // Identificador incorrecto.
    }

    if (id === null) {
        return { valido: true, status: null }; // Cliente sin comercial asignado.
    }

    if (!empleado || empleado.id !== id) {
        return { valido: false, status: 404 }; // Empleado inexistente.
    }

    if (String(empleado.rol).toUpperCase() !== 'COMERCIAL') {
        return { valido: false, status: 409 }; // Rol incorrecto.
    }

    if (empleado.activo === false) {
        return { valido: false, status: 409 }; // Comercial dado de baja.
    }

    return { valido: true, status: null }; // Comercial válido.
}


// ==================================================
// 4. FORMATO DE LOS INDICADORES KPI
// ==================================================

export function formatoKpi(k) {

    if (k.unidad === '€') {

        return new Intl.NumberFormat('es-ES', {
            style: 'currency',
            currency: 'EUR'
        }).format(Number(k.valor || 0)); // Formato monetario.
    }

    if (k.unidad === '%') {
        return `${Number(k.valor).toLocaleString('es-ES')} %`; // Porcentaje.
    }

    return Number(k.valor).toLocaleString('es-ES'); // Formato numérico.
}


// ==================================================
// 5. OBTENER SERIES DEL DASHBOARD
// ==================================================

export function serie(stats, nombre) {

    return (stats.series.find((s) => s.nombre === nombre)
        || { puntos: [] }).puntos; // Devuelve los puntos o un array vacío.
}


// ==================================================
// 6. FILTRAR EL PIPELINE COMERCIAL
// ==================================================

export function filtrarPipeline(puntos) {

    return puntos.filter((p) => p.etiqueta !== 'PERDIDA'); // Excluye oportunidades perdidas.
}
