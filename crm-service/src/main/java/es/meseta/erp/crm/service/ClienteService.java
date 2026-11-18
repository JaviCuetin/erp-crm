package es.meseta.erp.crm.service;

import es.meseta.erp.crm.dto.ClienteRequest;
import es.meseta.erp.crm.dto.ClienteResponse;
import es.meseta.erp.crm.exception.ConflictException;
import es.meseta.erp.crm.exception.ResourceNotFoundException;
import es.meseta.erp.crm.model.Cliente;
import es.meseta.erp.crm.model.EstadoCliente;
import es.meseta.erp.crm.repository.ClienteRepository;
import es.meseta.erp.crm.validation.NifCifValidator;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class ClienteService {

    private final ClienteRepository clientes;
    private final ComercialService comerciales;

    public ClienteService(ClienteRepository clientes, ComercialService comerciales) {
        this.clientes = clientes;
        this.comerciales = comerciales;
    }

    @Transactional(readOnly = true)
    public List<ClienteResponse> listar(String q, EstadoCliente estado, String provincia, Long comercialId) {
        return clientes.buscar(vacioANull(q), estado, vacioANull(provincia), comercialId).stream()
                .map(ClienteResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ClienteResponse obtener(Long id) {
        return ClienteResponse.from(buscar(id));
    }

    @Transactional
    public ClienteResponse crear(ClienteRequest req) {
        String nif = NifCifValidator.normalizar(req.nif());
        if (clientes.existsByNif(nif)) {
            throw new ConflictException("Ya existe un cliente con el NIF/CIF " + nif);
        }
        comerciales.validar(req.comercialId());
        Cliente c = new Cliente();
        c.setFechaAlta(LocalDate.now());
        c.setEstado(req.estado() != null ? req.estado() : EstadoCliente.LEAD);
        aplicar(c, req, nif);
        return ClienteResponse.from(clientes.save(c));
    }

    @Transactional
    public ClienteResponse actualizar(Long id, ClienteRequest req) {
        Cliente c = buscar(id);
        String nif = NifCifValidator.normalizar(req.nif());
        if (clientes.existsByNifAndIdNot(nif, id)) {
            throw new ConflictException("Ya existe otro cliente con el NIF/CIF " + nif);
        }
        if (req.comercialId() != null && !req.comercialId().equals(c.getComercialId())) {
            comerciales.validar(req.comercialId());
        }
        if (req.estado() != null) {
            c.setEstado(req.estado());
        }
        aplicar(c, req, nif);
        return ClienteResponse.from(clientes.save(c));
    }

    /** Baja lógica: el cliente pasa a INACTIVO, no se borra. */
    @Transactional
    public void darDeBaja(Long id) {
        Cliente c = buscar(id);
        c.setEstado(EstadoCliente.INACTIVO);
        clientes.save(c);
    }

    public Cliente buscar(Long id) {
        return clientes.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No existe el cliente con id " + id));
    }

    private void aplicar(Cliente c, ClienteRequest r, String nif) {
        c.setNif(nif);
        c.setRazonSocial(r.razonSocial().trim());
        c.setNombreComercial(r.nombreComercial());
        c.setEmail(r.email());
        c.setTelefono(r.telefono());
        c.setDireccion(r.direccion());
        c.setLocalidad(r.localidad());
        c.setProvincia(r.provincia());
        c.setCodigoPostal(r.codigoPostal());
        c.setTipo(r.tipo());
        c.setComercialId(r.comercialId());
    }

    private String vacioANull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
