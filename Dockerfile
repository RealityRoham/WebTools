FROM php:8.4-apache
WORKDIR /var/www/html
COPY index.php THIRD_PARTY_NOTICES.md ./
COPY assets/ ./assets/
COPY dist/ ./dist/
COPY data/ ./data/
COPY docs/LICENSES.md ./docs/
