const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Título é obrigatório'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Descrição é obrigatória'],
    trim: true,
  },
  company: {
    type: String,
    trim: true,
  },
  location: {
    type: String,
    trim: true,
  },
  type: {
    type: String,
    enum: ['PJ', 'CLT', 'Estágio'],
    default: 'CLT',
  },
  salary: {
    type: Number,
    min: [0, 'Salário não pode ser negativo'],
  },
  requirements: {
    type: [String],
    default: [],
  },
  benefits: {
    type: [String],
    default: [],
  },
  status: {
    type: String,
    enum: ['aberta', 'fechada', 'cancelada'],
    default: 'aberta',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Job', jobSchema);
