package es.meseta.erp.crm.controller;// Paquete donde se encuentran los controladores del CRM.
import es.meseta.erp.crm.dto.EstadisticasResponse;//Importamos el DTO que transporta las estadísticas.
import es.meseta.erp.crm.service.EstadisticasService;// Importamos el servicio que genera las estadísticas.
//Importamos las anotaciones de Spring.
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController //Indica que es un controlador de una API REST.
@RequestMapping("/api/estadisticas") //Define la ruta principal del controlador.
public class EstadisticasController {

    private final EstadisticasService estadisticas;     //Declaramos el servicio que utilizará el controlador.

    public EstadisticasController(EstadisticasService estadisticas) { //Constructor: Spring inyecta automáticamente el servicio.
        this.estadisticas = estadisticas;
    }

    /** KPIs para el cuadro de mando del portal (formato común). */
    @GetMapping
    public EstadisticasResponse estadisticas() {
        return estadisticas.generar();
    }
}
