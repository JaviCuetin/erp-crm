package es.meseta.erp.crm.service;

import es.meseta.erp.crm.client.VentasClient;
import es.meseta.erp.crm.dto.ClienteResponse;
import es.meseta.erp.crm.dto.ResumenClienteResponse;
import es.meseta.erp.crm.exception.ExternalServiceException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/** Ficha 360 del cliente: datos propios + pedidos y facturas de Ventas (I6). */
@Service
public class ResumenService {

    private static final Logger log = LoggerFactory.getLogger(ResumenService.class);

    private final ClienteService clientes;
    private final ContactoService contactos;
    private final OportunidadService oportunidades;
    private final InteraccionService interacciones;
    private final VentasClient ventas;

    public ResumenService(ClienteService clientes, ContactoService contactos, OportunidadService oportunidades,
                          InteraccionService interacciones, VentasClient ventas) {
        this.clientes = clientes;
        this.contactos = contactos;
        this.oportunidades = oportunidades;
        this.interacciones = interacciones;
        this.ventas = ventas;
    }

    /**
     * Si Ventas no responde (timeout/503) la ficha se sigue mostrando: pedidos y facturas vacíos
     * y un aviso para el usuario. No se tira la petición entera.
     */
    public ResumenClienteResponse resumen(Long clienteId) {
        ClienteResponse cliente = clientes.obtener(clienteId);
        List<String> avisos = new ArrayList<>();
        List<Map<String, Object>> pedidos = List.of();
        List<Map<String, Object>> facturas = List.of();
        boolean ventasOk = true;
        try {
            pedidos = ventas.pedidosDeCliente(clienteId);
            facturas = ventas.facturasDeCliente(clienteId);
        } catch (ExternalServiceException e) {
            log.warn("Ficha 360 sin datos de Ventas para el cliente {}: {}", clienteId, e.getMessage());
            ventasOk = false;
            pedidos = List.of();
            facturas = List.of();
            avisos.add("No se pueden mostrar los pedidos y facturas: " + e.getMessage());
        }
        return new ResumenClienteResponse(cliente, contactos.listar(clienteId),
                oportunidades.listar(null, null, clienteId),
                interacciones.listar(clienteId), pedidos, facturas, ventasOk, avisos);
    }
}
