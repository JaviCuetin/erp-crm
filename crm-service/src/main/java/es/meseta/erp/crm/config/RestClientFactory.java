
package es.meseta.erp.crm.config;

import org.springframework.http.client.SimpleClientHttpRequestFactory; // Configura las peticiones HTTP y sus tiempos de espera.
import org.springframework.web.client.RestClient; // Permite realizar peticiones HTTP a otros microservicios.

/** Crea RestClient con timeout de conexión y de lectura (3 s por defecto). */
public final class RestClientFactory { // Clase de utilidad que no permite herencia.

    private RestClientFactory() { // Constructor privado que impide instanciar la clase.
    }

    public static RestClient create(String baseUrl, int timeoutMs) { // Método estático que crea y configura un cliente REST.

        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory(); // Crea la fábrica de peticiones HTTP.

        factory.setConnectTimeout(timeoutMs); // Establece el tiempo máximo para establecer la conexión.

        factory.setReadTimeout(timeoutMs); // Establece el tiempo de espera de lectura de la respuesta.

        return RestClient.builder().baseUrl(baseUrl).requestFactory(factory).build(); // Construye y devuelve el cliente REST configurado.
    }
}
