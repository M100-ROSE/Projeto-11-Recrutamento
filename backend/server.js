require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const app = express();
const PORT = process.env.PORT || 5000;
app.use(helmet()); app.use(cors()); app.use(morgan('dev')); app.use(express.json());
app.get('/api/health', (req, res) => res.json({ status: 'online', service: 'Recrutamento', timestamp: new Date().toISOString() }));
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/vagas', require('./src/routes/jobs'));
app.use('/api/candidatos', require('./src/routes/candidates'));
if (require.main === module) {
  app.listen(PORT, () => console.log('Servidor rodando na porta ' + PORT));
}
module.exports = app;