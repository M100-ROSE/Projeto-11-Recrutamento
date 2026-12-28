require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoose = require('mongoose');
const { getJwtSecret } = require('./src/utils/jwtSecret');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(cors());
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}
app.use(express.json());

app.get('/api/health', (req, res) =>
  res.json({ status: 'online', service: 'Recrutamento', timestamp: new Date().toISOString() })
);
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/vagas', require('./src/routes/jobs'));
app.use('/api/candidatos', require('./src/routes/candidates'));
app.use('/api/candidaturas', require('./src/routes/applications'));
app.use('/api/estoque', require('./src/routes/estoque'));

async function connectDb(uri = process.env.MONGO_URI || 'mongodb://localhost:27017/recrutamento_db') {
  await mongoose.connect(uri);
  return mongoose.connection;
}

async function start() {
  getJwtSecret();
  await connectDb();
  return app.listen(PORT, () => console.log('Servidor rodando na porta ' + PORT));
}

if (require.main === module) {
  start().catch((error) => {
    console.error('Falha ao iniciar servidor:', error.message);
    process.exit(1);
  });
}

module.exports = { app, connectDb, start };
