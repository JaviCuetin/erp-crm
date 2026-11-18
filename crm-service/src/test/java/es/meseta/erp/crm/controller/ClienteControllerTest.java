package es.meseta.erp.crm.controller;

import es.meseta.erp.crm.exception.ConflictException;
import es.meseta.erp.crm.exception.ExternalServiceException;
import es.meseta.erp.crm.exception.ResourceNotFoundException;
import es.meseta.erp.crm.service.ClienteService;
import es.meseta.erp.crm.service.ContactoService;
import es.meseta.erp.crm.service.InteraccionService;
import es.meseta.erp.crm.service.ResumenService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Comprueba códigos HTTP y el formato de error común. */
@WebMvcTest(ClienteController.class)
class ClienteControllerTest {

    @Autowired
    MockMvc mvc;
    @MockBean
    ClienteService clientes;
    @MockBean
    ContactoService contactos;
    @MockBean
    InteraccionService interacciones;
    @MockBean
    ResumenService resumen;

    @Test
    void clienteInexistenteDevuelve404ConFormatoComun() throws Exception {
        when(clientes.obtener(99L)).thenThrow(new ResourceNotFoundException("No existe el cliente con id 99"));
        mvc.perform(get("/api/clientes/99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.error").value("Not Found"))
                .andExpect(jsonPath("$.message").value("No existe el cliente con id 99"))
                .andExpect(jsonPath("$.path").value("/api/clientes/99"))
                .andExpect(jsonPath("$.timestamp").exists());
    }

    @Test
    void altaConNifInvalidoDevuelve400() throws Exception {
        String json = """
                {"nif":"123","razonSocial":"X","tipo":"EMPRESA"}""";
        mvc.perform(post("/api/clientes").contentType(MediaType.APPLICATION_JSON).content(json))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("nif")));
    }

    @Test
    void altaSinCamposObligatoriosDevuelve400() throws Exception {
        mvc.perform(post("/api/clientes").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void altaCorrectaDevuelve201() throws Exception {
        String json = """
                {"nif":"B47123450","razonSocial":"Talleres Duero","tipo":"EMPRESA"}""";
        mvc.perform(post("/api/clientes").contentType(MediaType.APPLICATION_JSON).content(json))
                .andExpect(status().isCreated());
    }

    @Test
    void nifDuplicadoDevuelve409() throws Exception {
        when(clientes.crear(any())).thenThrow(new ConflictException("Ya existe un cliente con el NIF/CIF B47123450"));
        String json = """
                {"nif":"B47123450","razonSocial":"Talleres Duero","tipo":"EMPRESA"}""";
        mvc.perform(post("/api/clientes").contentType(MediaType.APPLICATION_JSON).content(json))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));
    }

    @Test
    void servicioExternoCaidoDevuelve503() throws Exception {
        when(resumen.resumen(1L)).thenThrow(new ExternalServiceException("RRHH no disponible"));
        mvc.perform(get("/api/clientes/1/resumen"))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.message").value("RRHH no disponible"));
    }

    @Test
    void estadoInvalidoEnFiltroDevuelve400() throws Exception {
        mvc.perform(get("/api/clientes").param("estado", "NOEXISTE"))
                .andExpect(status().isBadRequest());
    }
}
