const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nome é obrigatório'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'E-mail é obrigatório'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+(\.\w+)*(\.\w{2,3})$/, 'E-mail inválido'],
  },
  phone: {
    type: String,
    trim: true,
  },
  skills: {
    type: [String],
    default: [],
  },
  experience: {
    type: Number,
    min: [0, 'Experiência não pode ser negativa'],
  },
  cv: {
    type: String,
    trim: true,
  },
  status: {
    type: String,
    enum: ['ativo', 'inativo'],
    default: 'ativo',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Candidate', candidateSchema);
