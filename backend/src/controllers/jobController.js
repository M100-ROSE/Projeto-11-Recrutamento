const Job = require('../models/jobModel');

// GET /api/jobs - Listar todas as vagas
exports.getAll = async (req, res) => {
  try {
    const { status } = req.query;
    let query = {};
    if (status) {
      query.status = status;
    }
    const jobs = await Job.find(query).sort({ title: 1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar vagas' });
  }
};

// GET /api/jobs/:id - Buscar vaga por ID
exports.getById = async (req, res) => {
  try {
    const { id } = req.params;
    const job = await Job.findById(id);
    if (!job) {
      return res.status(404).json({ error: 'Vaga não encontrada' });
    }
    res.json(job);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar vaga' });
  }
};

// POST /api/jobs - Criar vaga
exports.create = async (req, res) => {
  try {
    const jobData = req.body;
    const job = new Job(jobData);
    const saved = await job.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// PUT /api/jobs/:id - Atualizar vaga
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const job = await Job.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    if (!job) {
      return res.status(404).json({ error: 'Vaga não encontrada' });
    }
    res.json(job);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// DELETE /api/jobs/:id - Remover vaga
exports.remove = async (req, res) => {
  try {
    const { id } = req.params;
    const job = await Job.findByIdAndDelete(id);
    if (!job) {
      return res.status(404).json({ error: 'Vaga não encontrada' });
    }
    res.json({ message: 'Vaga removida com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover vaga' });
  }
};
