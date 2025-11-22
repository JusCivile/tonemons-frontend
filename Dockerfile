# Stage 1: Сборка приложения
FROM node:20.13.1-alpine as build

# Создайте директорию приложения
WORKDIR /app

# Скопируйте зависимости и установите их
COPY package*.json ./
RUN npm install

COPY . .

# Выполните команду сборки приложения React
RUN npm run build

# Stage 2: Production сервер
FROM nginx:alpine
WORKDIR /app

RUN chown -R nginx:nginx /app && chmod -R 755 /app && \
  chown -R nginx:nginx /var/cache/nginx && \
  chown -R nginx:nginx /var/log/nginx && \
  chown -R nginx:nginx /etc/nginx/conf.d
RUN touch /var/run/nginx.pid && \
  chown -R nginx:nginx /var/run/nginx.pid
USER nginx
COPY --chown=nginx:nginx --from=build /app/build /usr/share/nginx/html
COPY --chown=nginx:nginx nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]
