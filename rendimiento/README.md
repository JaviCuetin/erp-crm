# Ejercicio 4 — Pruebas de rendimiento con Apache JMeter

## 1. Identificación

- Proyecto: ERP Distribuciones Meseta.
- Módulo: CRM.
- Responsable: Bonifacio S. Sima Mangue.
- Paquete D: Estadísticas, RRHH, Docker y Dashboard.
- Herramienta: Apache JMeter 5.6.3.
- Fecha: 16 y 17 de diciembre de 2026.

## 2. Objetivo

Evaluar el comportamiento del módulo CRM ante diferentes niveles de carga, comprobando los tiempos de respuesta, el porcentaje de errores y la capacidad de procesamiento.

Las pruebas se realizan sobre un entorno Docker aislado para evitar afectar a los datos y al trabajo de los demás integrantes del grupo.

## 3. Entorno de pruebas

- Backend: Spring Boot, puerto 18081.
- Frontend: Nginx, puerto 18091.
- Base de datos: MySQL 8.4.
- Generador de carga: Apache JMeter.
- Servicios externos: simulados mediante stubs.
- Proyecto Docker Compose: crm-pruebas.

## 4. Archivos utilizados

| Archivo | Función |
|---|---|
| crm-d.jmx | Plan de pruebas parametrizado de JMeter. |
| generar-datos.mjs | Generación reproducible de clientes ficticios y CSV. |
| umbrales.json | Configuración de los criterios de aceptación. |
| ../scripts/comprobar-rendimiento.mjs | Evaluación automática de los resultados. |

## 5. Peticiones evaluadas

| Método | Endpoint | Respuesta esperada |
|---|---|---|
| GET | /api/estadisticas | HTTP 200 |
| GET | /api/comerciales | HTTP 200 |
| POST | /api/clientes | HTTP 201 |

El plan incluye dos operaciones de lectura y una de escritura. Cada petición incorpora una aserción para comprobar el código HTTP esperado.

Los datos de las altas se obtienen de un archivo CSV con 20.000 registros ficticios. El generador consulta los NIF existentes para evitar duplicidades entre ejecuciones.

## 6. Configuración de carga

Se establece una carga normal de 5 usuarios y una hora punta de 10 usuarios, de acuerdo con las hipótesis del plan de pruebas.

La carga de estrés comienza con 20 usuarios y aumenta progresivamente hasta 320 usuarios.

Los escenarios definitivos tienen una duración de 60 segundos, una rampa de incorporación de 10 segundos y una pausa de 1.500 ms entre peticiones.

El piloto se ejecuta con un usuario durante 15 segundos.

## 7. Umbrales de aceptación

| Indicador | Umbral |
|---|---:|
| GET estadísticas p95 | 800 ms |
| GET comerciales p95 | 1.000 ms |
| POST clientes p95 | 1.500 ms |
| Porcentaje máximo de errores | 1 % |
| Throughput mínimo en punta y estrés | 5 peticiones/s |

El throughput mínimo no se exige durante el piloto ni durante la carga normal.

Los umbrales originales permanecen sin modificaciones.

## 8. Resultados obtenidos

| Usuarios | Peticiones | Media (ms) | Peticiones/s | Errores |
|---:|---:|---:|---:|---:|
| 1 | 9 | 72,89 | 0,71 | 0 % |
| 5 | 182 | 15,55 | 3,13 | 0 % |
| 10 | 363 | 10,54 | 6,22 | 0 % |
| 20 | 723 | 9,33 | 12,40 | 0 % |
| 40 | 1.434 | 13,45 | 24,65 | 0 % |
| 80 | 2.872 | 11,51 | 49,31 | 0 % |
| 160 | 5.754 | 6,07 | 98,74 | 0 % |
| 320 | 11.497 | 17,18 | 197,29 | 0 % |

Total: 22.834 peticiones correctas.

Todos los escenarios superan los umbrales aplicables.

## 9. Análisis del percentil 95

| Usuarios | GET estadísticas | GET comerciales | POST clientes |
|---:|---:|---:|---:|
| 5 | 19 ms | 8 ms | 22 ms |
| 10 | 17,75 ms | 7 ms | 20 ms |
| 20 | 15 ms | 6 ms | 19 ms |
| 40 | 27 ms | 8 ms | 28,65 ms |
| 80 | 25 ms | 7 ms | 24 ms |
| 160 | 12 ms | 3 ms | 12 ms |
| 320 | 51,15 ms | 8 ms | 68,30 ms |

Al pasar de 160 a 320 usuarios se observa un incremento significativo de los tiempos de respuesta.

La creación de clientes presenta el mayor incremento relativo del p95, pasando de 12 a 68,30 ms. Su tiempo máximo alcanza los 956 ms.

Durante el último tramo de la prueba de 320 usuarios, la media global aumenta hasta 30 ms.

Las posibles causas incluyen la concurrencia de escrituras, las transacciones y la disponibilidad de conexiones. No se dispone de evidencias suficientes para atribuir la degradación a un componente concreto.

## 10. Evolución del volumen de datos

| Escenario | Clientes acumulados |
|---|---:|
| Volumen inicial | 1.017 |
| Piloto | 1.020 |
| Normal | 1.079 |
| Punta | 1.197 |
| Estrés 20 | 1.432 |
| Estrés 40 | 1.898 |
| Estrés 80 | 2.831 |
| Estrés 160 | 4.701 |
| Estrés 320 | 8.437 |

El volumen inicial incluye 1.000 clientes generados y los 17 registros existentes previamente en el entorno de pruebas.

Se conservan los clientes creados durante cada escenario. Esto permite verificar la persistencia de los datos, aunque introduce diferencias en el volumen de la base de datos entre ejecuciones.

## 11. Monitorización de Docker

Se utiliza docker stats para observar el consumo de CPU y memoria.

En la última instantánea facilitada se registran:

| Contenedor | CPU | RAM |
|---|---:|---:|
| MySQL | 0,95 % | 510,5 MiB |
| Spring Boot | 0,32 % | 455,2 MiB |
| Nginx | 0,00 % | 10,64 MiB |

Estos valores representan una instantánea y no los máximos alcanzados durante la prueba.

Las consultas de registros recientes de Spring Boot y MySQL no muestran mensajes en el intervalo consultado.

El endpoint de salud confirma que el backend permanece operativo después de la prueba.

## 12. Comprobación automática

El script comprobar-rendimiento.mjs lee el archivo statistics.json generado por JMeter y lo compara con umbrales.json.

Devuelve:

- Código 0: todos los criterios aplicables se cumplen.
- Código 1: existe algún incumplimiento o error de evaluación.

Se realiza una demostración utilizando el escenario de hora punta.

Con el umbral original de 800 ms para GET estadísticas, el p95 de 17,75 ms produce un resultado aprobado.

Con una copia temporal que establece un límite de 1 ms, el mismo resultado produce un suspenso y devuelve el código 1.

La configuración temporal se guarda dentro de informes, directorio excluido del repositorio Git.

Esta demostración valida el funcionamiento del comprobador, pero no representa un fallo real de rendimiento del CRM.

## 13. Reproducción de las pruebas

Desde la raíz del proyecto, arrancar el entorno aislado:

```cmd
docker compose --env-file .env -p crm-pruebas -f e2e/docker-compose.test.yml up -d --wait
```

Configurar la ruta de JMeter:

```cmd
set "JMETER_HOME=C:\Herramientas\apache-jmeter-5.6.3"
```

Generar los datos:

```cmd
node rendimiento\generar-datos.mjs
```

Ejemplo de ejecución con 10 usuarios:

```cmd
call "%JMETER_HOME%\bin\jmeter.bat" -n -t "%CD%\rendimiento\crm-d.jmx" -Jhost=localhost -Jpuerto=18081 -Jusuarios=10 -Jduracion=60 -Jrampa=10 "-Jcsv=%CD%\informes\rendimiento\clientes.csv" -l "%CD%\informes\rendimiento\punta\resultados.jtl" -j "%CD%\informes\rendimiento\punta\jmeter.log" -e -o "%CD%\informes\rendimiento\punta\html"
```

Comprobar el resultado:

```cmd
node scripts\comprobar-rendimiento.mjs punta
```

Para nuevas ejecuciones deben utilizarse directorios de resultados nuevos y regenerarse previamente los datos CSV.

## 14. Incidencias durante las pruebas

Se detectó inicialmente un problema de formato XML en el archivo JMX debido a espacios anteriores a la declaración XML. Se corrigió el archivo sin modificar las reglas de negocio.

También se corrigió el comprobador para no exigir el throughput mínimo durante el piloto.

Una repetición accidental del escenario de 40 usuarios fue rechazada por JMeter porque el directorio HTML ya contenía el informe anterior. La ejecución original permaneció válida.

## 15. Conclusiones y limitaciones

El módulo CRM supera los umbrales establecidos hasta una carga de 320 usuarios virtuales, alcanzando 197,29 peticiones por segundo y un porcentaje de errores del 0 %.

Se identifica una degradación de los tiempos de respuesta al aumentar la carga de 160 a 320 usuarios, especialmente en la creación de clientes.

No se ha alcanzado un incumplimiento real de los umbrales dentro del rango probado. Por tanto, no se puede establecer todavía la capacidad máxima del sistema.

Las pruebas se realizan en un entorno local, con servicios externos simulados y un volumen de datos creciente. Los resultados no deben extrapolarse directamente a producción.

Se propone ampliar las pruebas posteriormente, manteniendo los umbrales originales y utilizando una monitorización continua de los recursos.

## 16. Uso de inteligencia artificial

Se ha utilizado ChatGPT como herramienta de apoyo para diseñar el plan JMeter, elaborar los scripts, interpretar los resultados, corregir incidencias y preparar la documentación.

Las ejecuciones, los informes y las comprobaciones se han realizado sobre el entorno local del proyecto.