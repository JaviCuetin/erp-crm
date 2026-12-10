
-- ==================================================
-- DATOS SEMILLA DEL CRM
-- Apartado 4.6 del enunciado.
-- ==================================================

-- INSERT IGNORE evita errores por claves duplicadas.
-- El script se ejecuta en cada arranque del servicio.
-- IDs obligatorios de clientes: del 1 al 5.
-- Los datos propios adicionales deben usar IDs a partir del 100.


-- ==================================================
-- 1. CLIENTES (5 REGISTROS)
-- ==================================================

-- Clientes 1-3: ACTIVO, asignados al comercial 2 (Lucía Pardo).
-- Clientes 4-5: LEAD, asignados al comercial 3 (Diego Sanz).

INSERT IGNORE INTO cliente (id, nif, razon_social, nombre_comercial, email, telefono, direccion, localidad, provincia, codigo_postal, tipo, estado, comercial_id, fecha_alta) VALUES

(1, 'B47123450', 'Talleres Duero S.L.', 'Talleres Duero', 'info@talleresduero.example', '983111222', 'Calle Industria 12', 'Valladolid', 'Valladolid', '47008', 'EMPRESA', 'ACTIVO', 2, '2026-09-01'),

(2, 'B47123468', 'Gestoría Pisuerga S.L.', 'Gestoría Pisuerga', 'contacto@gestoriapisuerga.example', '979333444', 'Avenida Cuba 5', 'Palencia', 'Palencia', '34001', 'EMPRESA', 'ACTIVO', 2, '2026-09-05'),

(3, 'G47123476', 'Academia Tormes', 'Academia Tormes', 'secretaria@academiatormes.example', '923555666', 'Plaza Mayor 3', 'Salamanca', 'Salamanca', '37002', 'EMPRESA', 'ACTIVO', 2, '2026-09-10'),

(4, 'B00123455', 'Hostal Las Murallas S.L.', 'Hostal Las Murallas', 'reservas@hostalmurallas.example', '920777888', 'Calle Lienzo Norte 8', 'Ávila', 'Ávila', '05001', 'EMPRESA', 'LEAD', 3, '2026-10-15'),

(5, 'B28123453', 'Construcciones Arlanza S.L.', 'Construcciones Arlanza', 'obras@arlanza.example', '947999000', 'Polígono Villalonquéjar, nave 4', 'Burgos', 'Burgos', '09001', 'EMPRESA', 'LEAD', 3, '2026-10-20');


-- ==================================================
-- 2. CONTACTOS (5 REGISTROS)
-- ==================================================

-- Cada contacto está asociado a un cliente mediante cliente_id.
-- principal=true identifica al contacto principal del cliente.

INSERT IGNORE INTO contacto (id, cliente_id, nombre, cargo, email, telefono, principal) VALUES

(1, 1, 'Carlos Méndez', 'Gerente', 'carlos@talleresduero.example', '600111222', true),

(2, 2, 'Rosa Alonso', 'Administradora', 'rosa@gestoriapisuerga.example', '600333444', true),

(3, 3, 'Ignacio Prieto', 'Director', 'direccion@academiatormes.example', '600555666', true),

(4, 4, 'Marta Sáez', 'Propietaria', 'marta@hostalmurallas.example', '600777888', true),

(5, 5, 'Julián Ortega', 'Jefe de compras', 'julian@arlanza.example', '600999000', true);


-- ==================================================
-- 3. OPORTUNIDADES COMERCIALES (4 REGISTROS)
-- ==================================================

-- Cada oportunidad pertenece a un cliente.
-- comercial_id identifica al comercial responsable.
-- probabilidad representa la posibilidad de cerrar la venta.
-- Estos registros alimentan las estadísticas del Dashboard.

INSERT IGNORE INTO oportunidad (id, cliente_id, titulo, importe_estimado, probabilidad, etapa, fecha_cierre_prevista, comercial_id) VALUES

(1, 1, 'Renovación de equipos del taller', 6500.00, 100, 'GANADA', '2026-10-01', 2),

(2, 2, 'Monitores y teclados para oficina', 3200.00, 75, 'NEGOCIACION', '2026-12-10', 2),

(3, 4, 'Equipamiento informático del hostal', 2400.00, 25, 'CUALIFICACION', '2026-12-20', 3),

(4, 5, 'Puestos de trabajo para la oficina de obra', 8900.00, 10, 'PROSPECCION', '2027-01-15', 3);


-- ==================================================
-- 4. INTERACCIONES COMERCIALES (3 REGISTROS)
-- ==================================================

-- Registra las comunicaciones realizadas con los clientes.
-- cliente_id identifica al cliente relacionado.
-- empleado_id identifica al empleado que realiza la interacción.

INSERT IGNORE INTO interaccion (id, cliente_id, tipo, fecha, asunto, descripcion, empleado_id) VALUES

(1, 1, 'REUNION', '2026-09-02 10:00:00', 'Primera reunión', 'Se presentan las tarifas para empresas.', 2),

(2, 4, 'LLAMADA', '2026-10-16 12:30:00', 'Toma de contacto', 'Interesados en renovar los equipos de recepción.', 3),

(3, 5, 'EMAIL', '2026-10-21 09:15:00', 'Envío de catálogo', 'Se envía el catálogo de portátiles y monitores.', 3);
