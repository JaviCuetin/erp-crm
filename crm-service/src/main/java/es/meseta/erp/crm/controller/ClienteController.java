package es.meseta.erp.crm.controller;

import es.meseta.erp.crm.dto.*;
import es.meseta.erp.crm.model.EstadoCliente;
import es.meseta.erp.crm.service.ClienteService;
import es.meseta.erp.crm.service.ContactoService;
import es.meseta.erp.crm.service.InteraccionService;
import es.meseta.erp.crm.service.ResumenService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clientes")
public class ClienteController {

    private final ClienteService clientes;
    private final ContactoService contactos;
    private final InteraccionService interacciones;
    private final ResumenService resumen;

    public ClienteController(ClienteService clientes, ContactoService contactos,
                             InteraccionService interacciones, ResumenService resumen) {
        this.clientes = clientes;
        this.contactos = contactos;
        this.interacciones = interacciones;
        this.resumen = resumen;
    }

    @GetMapping
    public List<ClienteResponse> listar(@RequestParam(required = false) String q,
                                        @RequestParam(required = false) EstadoCliente estado,
                                        @RequestParam(required = false) String provincia,
                                        @RequestParam(required = false) Long comercialId) {
        return clientes.listar(q, estado, provincia, comercialId);
    }

    /** Lo consume Ventas (I1). */
    @GetMapping("/{id}")
    public ClienteResponse obtener(@PathVariable Long id) {
        return clientes.obtener(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ClienteResponse crear(@Valid @RequestBody ClienteRequest req) {
        return clientes.crear(req);
    }

    @PutMapping("/{id}")
    public ClienteResponse actualizar(@PathVariable Long id, @Valid @RequestBody ClienteRequest req) {
        return clientes.actualizar(id, req);
    }

    /** Baja lógica: estado INACTIVO. */
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void baja(@PathVariable Long id) {
        clientes.darDeBaja(id);
    }

    @GetMapping("/{id}/contactos")
    public List<ContactoResponse> contactos(@PathVariable Long id) {
        return contactos.listar(id);
    }

    @PostMapping("/{id}/contactos")
    @ResponseStatus(HttpStatus.CREATED)
    public ContactoResponse crearContacto(@PathVariable Long id, @Valid @RequestBody ContactoRequest req) {
        return contactos.crear(id, req);
    }

    @GetMapping("/{id}/interacciones")
    public List<InteraccionResponse> interacciones(@PathVariable Long id) {
        return interacciones.listar(id);
    }

    @PostMapping("/{id}/interacciones")
    @ResponseStatus(HttpStatus.CREATED)
    public InteraccionResponse crearInteraccion(@PathVariable Long id, @Valid @RequestBody InteraccionRequest req) {
        return interacciones.crear(id, req);
    }

    /** Ficha 360: cliente + contactos + oportunidades + interacciones + pedidos y facturas (I6). */
    @GetMapping("/{id}/resumen")
    public ResumenClienteResponse resumen(@PathVariable Long id) {
        return resumen.resumen(id);
    }
}
