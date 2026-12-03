# Sistema Web de Registro Académico Universitario

Aplicación web (Node.js + Express) para registrar, listar, buscar, actualizar y eliminar estudiantes.

## Ejecución local
npm install
npm start     # http://localhost:8080

## Pruebas
npm test

## Docker
docker build -t sistema-academico .
docker run -d -p 8080:8080 sistema-academico

## Despliegue automatizado
Cada push a main o develop ejecuta GitHub Actions: pruebas, build y publicación de la imagen en Docker Hub (TU_USUARIO/sistema-academico).# sistema-academico
