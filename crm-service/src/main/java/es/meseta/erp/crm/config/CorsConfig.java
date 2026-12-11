
package es.meseta.erp.crm.config;

import org.springframework.beans.factory.annotation.Value; // Permite obtener valores del archivo de configuración.
import org.springframework.context.annotation.Configuration; // Identifica una clase de configuración de Spring.
import org.springframework.web.servlet.config.annotation.CorsRegistry; // Permite registrar las reglas de configuración CORS.
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer; // Interfaz que permite personalizar la configuración de Spring MVC.

/** CORS global: los orígenes permitidos vienen de CORS_ALLOWED_ORIGINS. */
@Configuration // Indica que esta clase contiene configuración de Spring.
public class CorsConfig implements WebMvcConfigurer { // Implementa la interfaz de configuración de Spring MVC.

    private final String[] allowedOrigins; // Array que almacena los orígenes autorizados.

    public CorsConfig(@Value("${cors.allowed-origins}") String[] allowedOrigins) { // Inyecta los orígenes definidos en application.properties.
        this.allowedOrigins = allowedOrigins; // Guarda los orígenes permitidos en el atributo de la clase.
    }

    @Override // Sobrescribe el método definido en WebMvcConfigurer.
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**") // Aplica la configuración CORS a todas las rutas del backend.
                .allowedOrigins(allowedOrigins) // Establece los orígenes autorizados.
                .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS") // Establece los métodos HTTP permitidos.
                .allowedHeaders("*"); // Permite cualquier cabecera de petición HTTP.
    }
}
