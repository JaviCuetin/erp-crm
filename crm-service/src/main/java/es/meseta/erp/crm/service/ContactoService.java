package es.meseta.erp.crm.service;

import es.meseta.erp.crm.dto.ContactoRequest;
import es.meseta.erp.crm.dto.ContactoResponse;
import es.meseta.erp.crm.exception.ResourceNotFoundException;
import es.meseta.erp.crm.model.Contacto;
import es.meseta.erp.crm.repository.ContactoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ContactoService {

    private final ContactoRepository contactos;
    private final ClienteService clientes;

    public ContactoService(ContactoRepository contactos, ClienteService clientes) {
        this.contactos = contactos;
        this.clientes = clientes;
    }

    @Transactional(readOnly = true)
    public List<ContactoResponse> listar(Long clienteId) {
        clientes.buscar(clienteId);
        return contactos.findByClienteIdOrderByPrincipalDescNombreAsc(clienteId).stream()
                .map(ContactoResponse::from).toList();
    }

    @Transactional
    public ContactoResponse crear(Long clienteId, ContactoRequest req) {
        Contacto c = new Contacto();
        c.setCliente(clientes.buscar(clienteId));
        aplicar(c, req);
        return ContactoResponse.from(guardar(c));
    }

    @Transactional
    public ContactoResponse actualizar(Long id, ContactoRequest req) {
        Contacto c = buscar(id);
        aplicar(c, req);
        return ContactoResponse.from(guardar(c));
    }

    @Transactional
    public void borrar(Long id) {
        contactos.delete(buscar(id));
    }

    private Contacto guardar(Contacto c) {
        Contacto guardado = contactos.save(c);
        if (guardado.isPrincipal()) { // solo un contacto principal por cliente
            contactos.findByClienteIdAndPrincipalTrue(guardado.getCliente().getId()).stream()
                    .filter(o -> !o.getId().equals(guardado.getId()))
                    .forEach(o -> o.setPrincipal(false));
        }
        return guardado;
    }

    private Contacto buscar(Long id) {
        return contactos.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No existe el contacto con id " + id));
    }

    private void aplicar(Contacto c, ContactoRequest r) {
        c.setNombre(r.nombre().trim());
        c.setCargo(r.cargo());
        c.setEmail(r.email());
        c.setTelefono(r.telefono());
        c.setPrincipal(r.principal());
    }
}
