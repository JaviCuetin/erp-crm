package es.meseta.erp.crm.service;

import es.meseta.erp.crm.dto.ClienteRequest;
import es.meseta.erp.crm.dto.ClienteResponse;
import es.meseta.erp.crm.exception.ConflictException;
import es.meseta.erp.crm.exception.ExternalServiceException;
import es.meseta.erp.crm.exception.ResourceNotFoundException;
import es.meseta.erp.crm.model.Cliente;
import es.meseta.erp.crm.model.EstadoCliente;
import es.meseta.erp.crm.model.TipoCliente;
import es.meseta.erp.crm.repository.ClienteRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ClienteServiceTest {

    @Mock
    ClienteRepository repo;
    @Mock
    ComercialService comerciales;

    ClienteService service;

    @BeforeEach
    void setUp() {
        service = new ClienteService(repo, comerciales);
        lenient().when(repo.save(any(Cliente.class))).thenAnswer(i -> i.getArgument(0));
    }

    private ClienteRequest req(String nif, Long comercialId) {
        return new ClienteRequest(nif, "Nueva S.L.", null, null, null, null, null, "Valladolid", null,
                TipoCliente.EMPRESA, null, comercialId);
    }

    @Test
    void altaComoLeadYNifNormalizado() {
        ClienteResponse r = service.crear(req(" b-47123450 ", 2L));
        assertEquals(EstadoCliente.LEAD, r.estado());
        assertEquals("B47123450", r.nif());
        assertNotNull(r.fechaAlta());
        verify(comerciales).validar(2L);
    }

    @Test
    void nifDuplicadoDevuelveConflicto() {
        when(repo.existsByNif("B47123450")).thenReturn(true);
        assertThrows(ConflictException.class, () -> service.crear(req("B47123450", null)));
        verify(repo, never()).save(any());
    }

    @Test
    void siRrhhFallaNoSeGuardaElCliente() {
        doThrow(new ExternalServiceException("RRHH caído")).when(comerciales).validar(99L);
        assertThrows(ExternalServiceException.class, () -> service.crear(req("B47123450", 99L)));
        verify(repo, never()).save(any());
    }

    @Test
    void laBajaEsLogicaYPasaAInactivo() {
        Cliente c = new Cliente();
        c.setId(1L);
        c.setEstado(EstadoCliente.ACTIVO);
        when(repo.findById(1L)).thenReturn(Optional.of(c));
        service.darDeBaja(1L);
        assertEquals(EstadoCliente.INACTIVO, c.getEstado());
        verify(repo, never()).delete(any());
        verify(repo, never()).deleteById(any());
    }

    @Test
    void clienteInexistenteDevuelve404() {
        when(repo.findById(77L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> service.obtener(77L));
    }

    @Test
    void actualizarConNifDeOtroClienteDevuelveConflicto() {
        Cliente c = new Cliente();
        c.setId(1L);
        when(repo.findById(1L)).thenReturn(Optional.of(c));
        when(repo.existsByNifAndIdNot("B47123468", 1L)).thenReturn(true);
        assertThrows(ConflictException.class, () -> service.actualizar(1L, req("B47123468", null)));
    }
}
