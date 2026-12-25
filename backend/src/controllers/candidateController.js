const Candidate = require('../models/candidateModel');

// GET /api/candidates - Listar todos os candidatos
exports.getAll = async (req, res) => {
  try {
    const { status } = req.query;
    let query = {};
    if (status) {
      query.status = status;
    }
    const candidates = await Candidate.find(query).sort({ name: 1 });
    res.json(candidates);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar candidatos' });
  }
};

// GET /api/candidates/:id - Buscar candidato por ID
exports.getById = async (req, res) => {
  try {
    const { id } = req.params;
    const candidate = await Candidate.findById(id);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidato não encontrado' });
    }
    res.json(candidate);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar candidato' });
  }
};

// POST /api/candidates - Criar candidato
exports.create = async (req, res) => {
  try {
    const candidateData = req.body;
    const candidate = new Candidate(candidateData);
    const saved = await candidate.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// PUT /api/candidates/:id - Atualizar candidato
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const candidate = await Candidate.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    if (!candidate) {
      return res.status(404).json({ error: 'Candidato não encontrado' });
    }
    res.json(candidate);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// DELETE /api/candidates/:id - Remover candidato
exports.remove = async (req, res) => {
  try {
    const { id } = req.params;
    const candidate = await Candidate.findByIdAndDelete(id);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidato não encontrado' });
    }
    res.json({ message: 'Candidato removido com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover candidato' });
  }
};
