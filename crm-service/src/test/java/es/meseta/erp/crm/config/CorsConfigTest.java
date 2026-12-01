package es.meseta.erp.crm.config;

import es.meseta.erp.crm.controller.EstadisticasController;
import es.meseta.erp.crm.service.EstadisticasService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = EstadisticasController.class,
        properties = "cors.allowed-origins=http://localhost:8080,http://localhost:8091")
class CorsConfigTest {

    @Autowired
    MockMvc mvc;
    @MockBean
    EstadisticasService estadisticas;

    @Test
    void permiteAlFrontalYAlPortalIncluidoPatch() throws Exception {
        for (String origen : new String[]{"http://localhost:8091", "http://localhost:8080"}) {
            mvc.perform(options("/api/estadisticas")
                            .header("Origin", origen)
                            .header("Access-Control-Request-Method", "PATCH"))
                    .andExpect(status().isOk())
                    .andExpect(header().string("Access-Control-Allow-Origin", origen));
        }
    }

    @Test
    void rechazaUnOrigenNoConfigurado() throws Exception {
        mvc.perform(options("/api/estadisticas")
                        .header("Origin", "http://otro.example")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isForbidden())
                .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
    }
}
