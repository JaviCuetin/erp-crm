package es.meseta.erp.crm.service;

import es.meseta.erp.crm.client.EmpleadoDto;
import es.meseta.erp.crm.client.RrhhClient;
import es.meseta.erp.crm.client.VentasClient;
import es.meseta.erp.crm.dto.ClienteResponse;
import es.meseta.erp.crm.dto.ResumenClienteResponse;
import es.meseta.erp.crm.exception.ConflictException;
import es.meseta.erp.crm.exception.ExternalServiceException;
import es.meseta.erp.crm.exception.ResourceNotFoundException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ComercialYResumenServiceTest {

    @Mock
    RrhhClient rrhh;
    @Mock
    VentasClient ventas;
    @Mock
    ClienteService clientes;
    @Mock
    ContactoService contactos;
    @Mock
    OportunidadService oportunidades;
    @Mock
    InteraccionService interacciones;

    @Test
    void comercialConRolComercialEsValido() {
        when(rrhh.obtenerEmpleado(2L)).thenReturn(new EmpleadoDto(2L, "Lucía", "Pardo", "COMERCIAL", true));
        assertDoesNotThrow(() -> new ComercialService(rrhh, true).validar(2L));
    }

    @Test
    void empleadoSinRolComercialDevuelveConflicto() {
        when(rrhh.obtenerEmpleado(4L)).thenReturn(new EmpleadoDto(4L, "Andrés", "Rojo", "ALMACEN", true));
        assertThrows(ConflictException.class, () -> new ComercialService(rrhh, true).validar(4L));
    }

    @Test
    void comercialInexistenteDevuelve404() {
        when(rrhh.obtenerEmpleado(99L)).thenThrow(new ResourceNotFoundException("no existe"));
        assertThrows(ResourceNotFoundException.class, () -> new ComercialService(rrhh, true).validar(99L));
    }

    @Test
    void sinValidacionActivaNoSeLlamaARrhh() {
        assertDoesNotThrow(() -> new ComercialService(rrhh, false).validar(99L));
        assertDoesNotThrow(() -> new ComercialService(rrhh, true).validar(null));
    }

    @Test
    void laFichaSeMuestraAunqueVentasEsteCaido() {
        ClienteResponse c = new ClienteResponse(1L, "B47123450", "Talleres", null, null, null, null, null,
                null, null, null, null, 2L, null);
        when(clientes.obtener(1L)).thenReturn(c);
        when(contactos.listar(1L)).thenReturn(List.of());
        when(oportunidades.listar(null, null, 1L)).thenReturn(List.of());
        when(interacciones.listar(1L)).thenReturn(List.of());
        when(ventas.pedidosDeCliente(1L)).thenThrow(new ExternalServiceException("Ventas no disponible"));

        ResumenClienteResponse r = new ResumenService(clientes, contactos, oportunidades, interacciones, ventas).resumen(1L);

        assertEquals(c, r.cliente());
        assertFalse(r.ventasDisponible());
        assertTrue(r.pedidos().isEmpty());
        assertTrue(r.facturas().isEmpty());
        assertEquals(1, r.avisos().size());
    }

    @Test
    void laFichaIncluyePedidosYFacturasDeVentas() {
        ClienteResponse c = new ClienteResponse(1L, "B47123450", "Talleres", null, null, null, null, null,
                null, null, null, null, 2L, null);
        when(clientes.obtener(1L)).thenReturn(c);
        when(contactos.listar(1L)).thenReturn(List.of());
        when(oportunidades.listar(null, null, 1L)).thenReturn(List.of());
        when(interacciones.listar(1L)).thenReturn(List.of());
        when(ventas.pedidosDeCliente(1L)).thenReturn(List.of(Map.of("numero", "PV-2026-0001")));
        when(ventas.facturasDeCliente(1L)).thenReturn(List.of(Map.of("numero", "F-2026-0001")));

        ResumenClienteResponse r = new ResumenService(clientes, contactos, oportunidades, interacciones, ventas).resumen(1L);

        assertTrue(r.ventasDisponible());
        assertEquals(1, r.pedidos().size());
        assertEquals(1, r.facturas().size());
        assertTrue(r.avisos().isEmpty());
    }
}
