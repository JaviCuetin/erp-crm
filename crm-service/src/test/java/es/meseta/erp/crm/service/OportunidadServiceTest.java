package es.meseta.erp.crm.service;

import es.meseta.erp.crm.dto.OportunidadRequest;
import es.meseta.erp.crm.dto.OportunidadResponse;
import es.meseta.erp.crm.exception.ConflictException;
import es.meseta.erp.crm.model.Cliente;
import es.meseta.erp.crm.model.EstadoCliente;
import es.meseta.erp.crm.model.EtapaOportunidad;
import es.meseta.erp.crm.model.Oportunidad;
import es.meseta.erp.crm.repository.OportunidadRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OportunidadServiceTest {

    @Mock
    OportunidadRepository repo;
    @Mock
    ClienteService clientes;
    @Mock
    ComercialService comerciales;

    OportunidadService service;
    Cliente cliente;

    @BeforeEach
    void setUp() {
        service = new OportunidadService(repo, clientes, comerciales);
        cliente = new Cliente();
        cliente.setId(4L);
        cliente.setRazonSocial("Hostal Las Murallas");
        cliente.setEstado(EstadoCliente.LEAD);
        cliente.setComercialId(3L);
        lenient().when(repo.save(any(Oportunidad.class))).thenAnswer(i -> i.getArgument(0));
    }

    private Oportunidad abierta(EtapaOportunidad etapa) {
        Oportunidad o = new Oportunidad();
        o.setId(10L);
        o.setCliente(cliente);
        o.setEtapa(etapa);
        o.setProbabilidad(etapa.getProbabilidad());
        o.setTitulo("t");
        o.setImporteEstimado(BigDecimal.TEN);
        when(repo.findConClienteById(10L)).thenReturn(Optional.of(o));
        return o;
    }

    @Test
    void laOportunidadNuevaEmpiezaEnProspeccionConProbabilidad10() {
        when(clientes.buscar(4L)).thenReturn(cliente);
        OportunidadResponse r = service.crear(new OportunidadRequest(4L, "Equipos", new BigDecimal("1000.00"), null, null));
        assertEquals(EtapaOportunidad.PROSPECCION, r.etapa());
        assertEquals(10, r.probabilidad());
        assertEquals(3L, r.comercialId(), "hereda el comercial del cliente");
        verify(comerciales).validar(3L);
    }

    @Test
    void laProbabilidadSeAjustaPorEtapa() {
        int[] esperado = {10, 25, 50, 75, 100, 0};
        EtapaOportunidad[] etapas = EtapaOportunidad.values();
        for (int i = 0; i < etapas.length; i++) {
            assertEquals(esperado[i], etapas[i].getProbabilidad(), etapas[i].name());
        }
        abierta(EtapaOportunidad.PROSPECCION);
        assertEquals(75, service.cambiarEtapa(10L, EtapaOportunidad.NEGOCIACION).probabilidad());
    }

    @Test
    void alGanarUnClienteLeadPasaAActivo() {
        abierta(EtapaOportunidad.NEGOCIACION);
        OportunidadResponse r = service.cambiarEtapa(10L, EtapaOportunidad.GANADA);
        assertEquals(100, r.probabilidad());
        assertEquals(EstadoCliente.ACTIVO, cliente.getEstado());
    }

    @Test
    void alGanarUnClienteInactivoNoCambiaDeEstado() {
        cliente.setEstado(EstadoCliente.INACTIVO);
        abierta(EtapaOportunidad.NEGOCIACION);
        service.cambiarEtapa(10L, EtapaOportunidad.GANADA);
        assertEquals(EstadoCliente.INACTIVO, cliente.getEstado());
    }

    @Test
    void alPerderElClienteNoCambiaYLaProbabilidadEsCero() {
        abierta(EtapaOportunidad.PROPUESTA);
        assertEquals(0, service.cambiarEtapa(10L, EtapaOportunidad.PERDIDA).probabilidad());
        assertEquals(EstadoCliente.LEAD, cliente.getEstado());
    }

    @Test
    void unaOportunidadCerradaNoPuedeCambiarDeEtapa() {
        abierta(EtapaOportunidad.GANADA);
        assertThrows(ConflictException.class, () -> service.cambiarEtapa(10L, EtapaOportunidad.PROPUESTA));
        abierta(EtapaOportunidad.PERDIDA);
        assertThrows(ConflictException.class, () -> service.cambiarEtapa(10L, EtapaOportunidad.PROSPECCION));
    }

    @Test
    void noSeCreanOportunidadesParaClientesInactivos() {
        cliente.setEstado(EstadoCliente.INACTIVO);
        when(clientes.buscar(4L)).thenReturn(cliente);
        assertThrows(ConflictException.class,
                () -> service.crear(new OportunidadRequest(4L, "x", BigDecimal.ONE, null, null)));
        verify(repo, never()).save(any());
    }
}
