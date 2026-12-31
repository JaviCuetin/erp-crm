# Imagen de Nginx con las vulnerabilidades detectadas corregidas.
FROM nginx:1.31.9-alpine

# Copia los archivos del frontend.
COPY . /usr/share/nginx/html

# Incorpora la configuracion de seguridad.
COPY nginx-security.conf /etc/nginx/conf.d/00-security.conf

# Evita publicar el archivo de configuracion.
RUN rm -f /usr/share/nginx/html/nginx-security.conf

EXPOSE 80