require('dotenv').config();
const express = require('express');

const app = express();
app.use('/health', require('./src/routes/health'));

const port = Number(process.env.NODE_DOCKER_PORT) || 8080;
app.listen(port, () => console.log(`Server: http://localhost:${port}`));