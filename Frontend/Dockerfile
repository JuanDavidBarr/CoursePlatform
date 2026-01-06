# Usar Nginx como servidor web para archivos estáticos
FROM nginx:alpine

# Copiar archivos del frontend al directorio de Nginx
COPY . /usr/share/nginx/html

# Copiar configuración personalizada de Nginx (opcional)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Exponer puerto 80
EXPOSE 80

# Nginx se ejecuta automáticamente
CMD ["nginx", "-g", "daemon off;"]