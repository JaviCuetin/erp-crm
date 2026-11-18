package es.meseta.erp.crm.controller;

import es.meseta.erp.crm.dto.ContactoRequest;
import es.meseta.erp.crm.dto.ContactoResponse;
import es.meseta.erp.crm.service.ContactoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/contactos")
public class ContactoController {

    private final ContactoService contactos;

    public ContactoController(ContactoService contactos) {
        this.contactos = contactos;
    }

    @PutMapping("/{id}")
    public ContactoResponse actualizar(@PathVariable Long id, @Valid @RequestBody ContactoRequest req) {
        return contactos.actualizar(id, req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void borrar(@PathVariable Long id) {
        contactos.borrar(id);
    }
}
