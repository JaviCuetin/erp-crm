package es.meseta.erp.crm.service;

import es.meseta.erp.crm.dto.InteraccionRequest;
import es.meseta.erp.crm.dto.InteraccionResponse;
import es.meseta.erp.crm.model.Interaccion;
import es.meseta.erp.crm.repository.InteraccionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class InteraccionService {

    private final InteraccionRepository interacciones;
    private final ClienteService clientes;

    public InteraccionService(InteraccionRepository interacciones, ClienteService clientes) {
        this.interacciones = interacciones;
        this.clientes = clientes;
    }

    @Transactional(readOnly = true)
    public List<InteraccionResponse> listar(Long clienteId) {
        clientes.buscar(clienteId);
        return interacciones.findByClienteIdOrderByFechaDesc(clienteId).stream()
                .map(InteraccionResponse::from).toList();
    }

    @Transactional
    public InteraccionResponse crear(Long clienteId, InteraccionRequest req) {
        Interaccion i = new Interaccion();
        i.setCliente(clientes.buscar(clienteId));
        i.setTipo(req.tipo());
        i.setFecha(req.fecha() != null ? req.fecha() : LocalDateTime.now().withNano(0));
        i.setAsunto(req.asunto().trim());
        i.setDescripcion(req.descripcion());
        i.setEmpleadoId(req.empleadoId());
        return InteraccionResponse.from(interacciones.save(i));
    }
}
