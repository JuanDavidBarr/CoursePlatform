# Usamos Nginx como servidor web
FROM nginx:alpine

# Copiar todos los archivos del frontend al directorio de Nginx
COPY . /usr/share/nginx/html

# Crear un archivo de configuración de Nginx personalizado
# Esto es necesario para que funcione correctamente con rutas
RUN echo 'server { \
    listen 80; \
    server_name localhost; \
    root /usr/share/nginx/html; \
    index index.html; \
    \
    location / { \
        try_files $uri $uri/ /index.html; \
    } \
    \
    # Configuración de CORS para desarrollo \
    location /api/ { \
        add_header Access-Control-Allow-Origin *; \
    } \
}' > /etc/nginx/conf.d/default.conf

# Exponer el puerto 80
EXPOSE 80

# Nginx se inicia automáticamente
CMD ["nginx", "-g", "daemon off;"]