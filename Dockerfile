# syntax=docker/dockerfile:1

# 1. Dependensi PHP
FROM composer:2 AS vendor
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist --no-interaction
COPY . .
RUN composer dump-autoload --optimize --no-dev

# 2. Aset frontend: React + Inertia, Tailwind, dan font Plus Jakarta Sans yang di-host sendiri
FROM node:24-alpine AS assets
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY vite.config.js tsconfig.json ./
COPY resources ./resources
RUN npm run typecheck && npm run build

# 3. Aplikasi Laravel di PHP-FPM, berjalan sebagai www-data (bukan root)
FROM php:8.4-fpm-alpine AS app
RUN docker-php-ext-install pdo_mysql opcache \
    && cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"
COPY docker/app/php.ini $PHP_INI_DIR/conf.d/zz-app.ini
COPY docker/app/fpm.conf /usr/local/etc/php-fpm.d/zz-app.conf
WORKDIR /var/www/html
COPY --from=vendor --chown=www-data:www-data /app ./
COPY --from=assets --chown=www-data:www-data /app/public/build ./public/build
COPY --from=assets --chown=www-data:www-data /app/bootstrap/ssr ./bootstrap/ssr
RUN php artisan package:discover \
    && chown -R www-data:www-data storage bootstrap/cache \
    && chmod -R o-rwx storage bootstrap/cache
COPY --chmod=755 docker/app/entrypoint.sh /usr/local/bin/app-entrypoint
USER www-data
ENTRYPOINT ["app-entrypoint"]
CMD ["php-fpm"]

# 4. Server SSR Inertia: merender HTML awal halaman React (SEO dan tampilan pertama lebih cepat)
FROM node:24-alpine AS ssr
WORKDIR /app
COPY --from=assets --chown=node:node /app/bootstrap/ssr ./bootstrap/ssr
USER node
ENV SSR_HOST=0.0.0.0
EXPOSE 13714
CMD ["node", "bootstrap/ssr/ssr.js"]

# 5. Nginx sebagai reverse proxy dan terminasi HTTPS
FROM nginx:1.29-alpine AS web
RUN apk add --no-cache openssl
COPY docker/nginx/templates /etc/nginx/templates
COPY --chmod=755 docker/nginx/gen-cert.sh /docker-entrypoint.d/05-gen-cert.sh
COPY public /var/www/html/public
COPY --from=assets /app/public/build /var/www/html/public/build
