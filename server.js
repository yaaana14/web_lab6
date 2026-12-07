require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const YAML = require('yaml');
const swaggerUi = require('swagger-ui-express');
const { notFound, errorHandler } = require('./src/middleware/errorHandler');

const app = express();

// Специфікація читається з файлу під час запуску, у коді її немає
const spec = YAML.parse(
  fs.readFileSync(path.join(__dirname, 'openapi.yaml'), 'utf8')
);

// 1. Загальні: логування запитів
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    console.log(req.method, req.originalUrl, res.statusCode, `${Date.now() - start}ms`);
  });
  next();
});

// 2. Розбір тіла запиту
app.use(express.json());

// 3. Фіксовані шляхи, потім загальний /:code
app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));
app.use('/health', require('./src/routes/health'));
app.use('/api/links', require('./src/routes/links'));
app.use('/', require('./src/routes/redirect'));

// 4. В кінці: 404 і обробка помилок
app.use(notFound);
app.use(errorHandler);

const port = Number(process.env.NODE_DOCKER_PORT) || 8080;
app.listen(port, () => console.log(`Server: http://localhost:${port}`));