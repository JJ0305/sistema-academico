# 1. Imagen base
FROM node:20-alpine

# 2. Directorio de trabajo
WORKDIR /app

# 3 y 4. Copiar manifiestos e instalar dependencias (aprovecha la caché de capas)
COPY package*.json ./
RUN npm ci --omit=dev

# 3. Copiar el resto del código
COPY . .

# 5. Construcción: Node.js no compila; se valida la sintaxis
RUN npm run build

# 6. Puerto
ENV NODE_ENV=production
EXPOSE 8080

# Ejecutar con usuario sin privilegios
USER node

# 7. Comando de arranque
CMD ["node", "src/server.js"]