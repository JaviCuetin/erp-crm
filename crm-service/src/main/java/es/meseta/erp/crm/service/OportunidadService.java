package es.meseta.erp.crm.service;

import es.meseta.erp.crm.dto.OportunidadRequest;
import es.meseta.erp.crm.dto.OportunidadResponse;
import es.meseta.erp.crm.exception.ConflictException;
import es.meseta.erp.crm.exception.ResourceNotFoundException;
import es.meseta.erp.crm.model.Cliente;
import es.meseta.erp.crm.model.EstadoCliente;
import es.meseta.erp.crm.model.EtapaOportunidad;
import es.meseta.erp.crm.model.Oportunidad;
import es.meseta.erp.crm.repository.OportunidadRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class OportunidadService {

    private final OportunidadRepository oportunidades;
    private final ClienteService clientes;
    private final ComercialService comerciales;

    public OportunidadService(OportunidadRepository oportunidades, ClienteService clientes,
                              ComercialService comerciales) {
        this.oportunidades = oportunidades;
        this.clientes = clientes;
        this.comerciales = comerciales;
    }

    @Transactional(readOnly = true)
    public List<OportunidadResponse> listar(EtapaOportunidad etapa, Long comercialId, Long clienteId) {
        return oportunidades.buscar(etapa, comercialId, clienteId).stream()
                .map(OportunidadResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public OportunidadResponse obtener(Long id) {
        return OportunidadResponse.from(buscar(id));
    }

    @Transactional
    public OportunidadResponse crear(OportunidadRequest req) {
        Cliente cliente = clientes.buscar(req.clienteId());
        if (cliente.getEstado() == EstadoCliente.INACTIVO) {
            throw new ConflictException("No se pueden crear oportunidades para un cliente INACTIVO");
        }
        Long comercialId = req.comercialId() != null ? req.comercialId() : cliente.getComercialId();
        comerciales.validar(comercialId);

        Oportunidad o = new Oportunidad();
        o.setCliente(cliente);
        o.setComercialId(comercialId);
        o.setEtapa(EtapaOportunidad.PROSPECCION);
        o.setProbabilidad(EtapaOportunidad.PROSPECCION.getProbabilidad());
        aplicar(o, req);
        return OportunidadResponse.from(oportunidades.save(o));
    }

    @Transactional
    public OportunidadResponse actualizar(Long id, OportunidadRequest req) {
        Oportunidad o = buscar(id);
        comprobarAbierta(o);
        if (!o.getCliente().getId().equals(req.clienteId())) {
            throw new ConflictException("No se puede cambiar el cliente de una oportunidad existente");
        }
        if (req.comercialId() != null && !req.comercialId().equals(o.getComercialId())) {
            comerciales.validar(req.comercialId());
            o.setComercialId(req.comercialId());
        }
        aplicar(o, req);
        return OportunidadResponse.from(oportunidades.save(o));
    }

    /**
     * Cambia la etapa del pipeline. GANADA y PERDIDA son finales (409 si ya está cerrada).
     * La probabilidad se ajusta sola y, al ganar, un cliente LEAD pasa a ACTIVO.
     */
    @Transactional
    public OportunidadResponse cambiarEtapa(Long id, EtapaOportunidad nueva) {
        Oportunidad o = buscar(id);
        comprobarAbierta(o);
        o.setEtapa(nueva);
        o.setProbabilidad(nueva.getProbabilidad());
        if (nueva == EtapaOportunidad.GANADA) {
            Cliente cliente = o.getCliente();
            if (cliente.getEstado() == EstadoCliente.LEAD) {
                cliente.setEstado(EstadoCliente.ACTIVO);
            }
        }
        return OportunidadResponse.from(oportunidades.save(o));
    }

    private void comprobarAbierta(Oportunidad o) {
        if (o.getEtapa().esFinal()) {
            throw new ConflictException("La oportunidad " + o.getId() + " ya está cerrada (" + o.getEtapa()
                    + ") y no se puede modificar");
        }
    }

    private Oportunidad buscar(Long id) {
        return oportunidades.findConClienteById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No existe la oportunidad con id " + id));
    }

    private void aplicar(Oportunidad o, OportunidadRequest r) {
        o.setTitulo(r.titulo().trim());
        o.setImporteEstimado(r.importeEstimado());
        o.setFechaCierrePrevista(r.fechaCierrePrevista());
    }
}
