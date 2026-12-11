
# ==================================================
# ETAPA 1: COMPILACIÓN DEL PROYECTO
# ==================================================

# Utiliza una imagen con Maven 3.9 y Java 21 JDK.
# Identifica esta etapa con el nombre build.
FROM maven:3.9-eclipse-temurin-21 AS build

# Establece /app como directorio de trabajo.
WORKDIR /app

# Copia el archivo de configuración de Maven al contenedor.
COPY pom.xml .

# Descarga previamente las dependencias del proyecto.
# -q reduce los mensajes mostrados durante la ejecución.
RUN mvn -q dependency:go-offline

# Copia el código fuente del proyecto al contenedor.
COPY src ./src

# Compila y empaqueta el proyecto generando el archivo JAR.
# -DskipTests omite la ejecución de las pruebas.
RUN mvn -q package -DskipTests


# ==================================================
# ETAPA 2: EJECUCIÓN DEL MICROSERVICIO
# ==================================================

# Utiliza una imagen con Java 21 JRE para ejecutar la aplicación.
FROM eclipse-temurin:21-jre

# Establece el directorio de trabajo de la imagen final.
WORKDIR /app

# Copia el archivo JAR generado en la etapa build.
# Renombra el archivo como app.jar.
COPY --from=build /app/target/*.jar app.jar

# Documenta el puerto utilizado por el microservicio CRM.
EXPOSE 8081

# Ejecuta la aplicación Spring Boot al iniciar el contenedor.
ENTRYPOINT ["java", "-jar", "app.jar"]
