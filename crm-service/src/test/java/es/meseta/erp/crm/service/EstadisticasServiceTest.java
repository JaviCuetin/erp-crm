package es.meseta.erp.crm.service;

import es.meseta.erp.crm.dto.EstadisticasResponse;
import es.meseta.erp.crm.model.EstadoCliente;
import es.meseta.erp.crm.model.EtapaOportunidad;
import es.meseta.erp.crm.repository.ClienteRepository;
import es.meseta.erp.crm.repository.OportunidadRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EstadisticasServiceTest {

    @Mock
    ClienteRepository clientes;
    @Mock
    OportunidadRepository oportunidades;
    @InjectMocks
    EstadisticasService service;

    private static Object[] fila(Object... valores) {
        return valores;
    }

    private static BigDecimal kpi(EstadisticasResponse r, String clave) {
        return r.kpis().stream().filter(k -> k.clave().equals(clave)).findFirst().orElseThrow().valor();
    }

    private static List<EstadisticasResponse.Punto> serie(EstadisticasResponse r, String nombre) {
        return r.series().stream().filter(s -> s.nombre().equals(nombre)).findFirst().orElseThrow().puntos();
    }

    private static void assertImporte(String esperado, BigDecimal real) {
        assertEquals(0, new BigDecimal(esperado).compareTo(real), "esperado " + esperado + " y es " + real);
    }

    @Test
    void elPipelineSoloSumaLasOportunidadesAbiertas() {
        when(oportunidades.resumenPorEtapa()).thenReturn(List.of(
                fila(EtapaOportunidad.PROSPECCION, 1L, new BigDecimal("8900.00")),
                fila(EtapaOportunidad.NEGOCIACION, 2L, new BigDecimal("3200.50")),
                fila(EtapaOportunidad.GANADA, 1L, new BigDecimal("6500.00")),
                fila(EtapaOportunidad.PERDIDA, 1L, new BigDecimal("999.00"))));

        EstadisticasResponse r = service.generar();

        assertImporte("3", kpi(r, "oportunidadesAbiertas"));
        assertImporte("12100.50", kpi(r, "valorPipeline"));
    }

    @Test
    void laTasaDeConversionEsGanadasEntreCerradas() {
        when(oportunidades.resumenPorEtapa()).thenReturn(List.of(
                fila(EtapaOportunidad.GANADA, 1L, BigDecimal.TEN),
                fila(EtapaOportunidad.PERDIDA, 2L, BigDecimal.TEN),
                fila(EtapaOportunidad.PROPUESTA, 5L, BigDecimal.TEN)));

        assertImporte("33.33", kpi(service.generar(), "tasaConversion"));
    }

    @Test
    void sinDatosTodoValeCeroYNoHayDivisionPorCero() {
        EstadisticasResponse r = service.generar();

        r.kpis().forEach(k -> assertImporte("0", k.valor()));
    }

    @Test
    void cuentaClientesPorEstadoYRellenaLosEstadosSinDatos() {
        when(clientes.contarPorEstado()).thenReturn(List.of(
                fila(EstadoCliente.ACTIVO, 3L),
                fila(EstadoCliente.LEAD, 2L)));

        EstadisticasResponse r = service.generar();

        assertImporte("5", kpi(r, "totalClientes"));
        assertImporte("3", kpi(r, "clientesActivos"));
        assertImporte("2", kpi(r, "leads"));
        assertEquals(EstadoCliente.values().length, serie(r, "clientesPorEstado").size());
        assertEquals(EtapaOportunidad.values().length, serie(r, "pipelinePorEtapa").size());
    }

    @Test
    void respetaElFormatoComunDelPortal() {
        when(clientes.contarPorProvincia()).thenReturn(List.<Object[]>of(fila("Valladolid", 4L)));

        EstadisticasResponse r = service.generar();

        assertEquals("crm", r.modulo());
        assertNotNull(r.generadoEn());
        assertEquals(List.of("clientesPorEstado", "pipelinePorEtapa", "clientesPorProvincia"),
                r.series().stream().map(EstadisticasResponse.Serie::nombre).toList());
        assertEquals("Valladolid", serie(r, "clientesPorProvincia").get(0).etiqueta());
    }
}
