FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
# Solo se copian los archivos de la página (nada de .git ni archivos de Windows)
COPY index.html style.css script.js i18n.js cover.jpeg story.jpeg cancion.mp3 /usr/share/nginx/html/
COPY INVITACION /usr/share/nginx/html/INVITACION
COPY FONDO /usr/share/nginx/html/FONDO
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -q --spider http://127.0.0.1/ || exit 1
