const Job = require('../models/jobModel');
const Candidate = require('../models/candidateModel');
const Application = require('../models/applicationModel');

// POST /api/applications - Criar candidatura
exports.create = async (req, res) => {
  try {
    const { job, candidate, message } = req.body;

    if (!job || !candidate) {
      return res.status(400).json({ error: 'job e candidate são obrigatórios' });
    }

    const jobDoc = await Job.findById(job);
    if (!jobDoc) {
      return res.status(404).json({ error: 'Vaga não encontrada' });
    }

    const candidateDoc = await Candidate.findById(candidate);
    if (!candidateDoc) {
      return res.status(404).json({ error: 'Candidato não encontrado' });
    }

    const existing = await Application.findOne({
      job,
      candidate,
      status: { $in: ['pendente', 'aceita'] },
    });
    if (existing) {
      return res.status(400).json({ error: 'Candidatura já existe para esta vaga e candidato' });
    }

    const application = new Application({ job, candidate, message });
    const saved = await application.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// GET /api/applications - Listar candidaturas (filtros opcionais por job ou candidate)
exports.getAll = async (req, res) => {
  try {
    const { job, candidate } = req.query;
    let query = {};
    if (job) {
      query.job = job;
    }
    if (candidate) {
      query.candidate = candidate;
    }
    const applications = await Application.find(query)
      .populate('job', 'title company location status')
      .populate('candidate', 'name email status')
      .sort({ appliedAt: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar candidaturas' });
  }
};

// GET /api/applications/:id - Buscar candidatura por ID
exports.getById = async (req, res) => {
  try {
    const { id } = req.params;
    const application = await Application.findById(id)
      .populate('job', 'title company location status')
      .populate('candidate', 'name email status');
    if (!application) {
      return res.status(404).json({ error: 'Candidatura não encontrada' });
    }
    res.json(application);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar candidatura' });
  }
};

// PUT /api/applications/:id - Atualizar candidatura (status, mensagem)
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const application = await Application.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    if (!application) {
      return res.status(404).json({ error: 'Candidatura não encontrada' });
    }
    res.json(application);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// DELETE /api/applications/:id - Remover candidatura
exports.remove = async (req, res) => {
  try {
    const { id } = req.params;
    const application = await Application.findByIdAndDelete(id);
    if (!application) {
      return res.status(404).json({ error: 'Candidatura não encontrada' });
    }
    res.json({ message: 'Candidatura removida com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover candidatura' });
  }
};
