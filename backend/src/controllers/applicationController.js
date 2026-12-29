const Job = require('../models/jobModel');
const Candidate = require('../models/candidateModel');
const Application = require('../models/applicationModel');
const { isValidObjectId, pick, handleError } = require('../utils/http');

const APPLICATION_UPDATE_FIELDS = ['status', 'message'];

exports.create = async (req, res) => {
  try {
    const { job, candidate, message } = req.body || {};

    if (!job || !candidate) {
      return res.status(400).json({ error: 'job e candidate são obrigatórios' });
    }
    if (!isValidObjectId(job) || !isValidObjectId(candidate)) {
      return res.status(400).json({ error: 'job e candidate devem ser IDs válidos' });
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
    return res.status(201).json(saved);
  } catch (error) {
    return handleError(res, error, 'Erro ao criar candidatura');
  }
};

exports.getAll = async (req, res) => {
  try {
    const { job, candidate } = req.query;
    const query = {};
    if (job) {
      if (!isValidObjectId(job)) {
        return res.status(400).json({ error: 'ID da vaga inválido' });
      }
      query.job = job;
    }
    if (candidate) {
      if (!isValidObjectId(candidate)) {
        return res.status(400).json({ error: 'ID do candidato inválido' });
      }
      query.candidate = candidate;
    }

    const applications = await Application.find(query)
      .populate('job', 'title company location status')
      .populate('candidate', 'name email status')
      .sort({ appliedAt: -1 });
    return res.json(applications);
  } catch (error) {
    return handleError(res, error, 'Erro ao listar candidaturas');
  }
};

exports.getById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    const application = await Application.findById(id)
      .populate('job', 'title company location status')
      .populate('candidate', 'name email status');
    if (!application) {
      return res.status(404).json({ error: 'Candidatura não encontrada' });
    }
    return res.json(application);
  } catch (error) {
    return handleError(res, error, 'Erro ao buscar candidatura');
  }
};

exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    const application = await Application.findByIdAndUpdate(
      id,
      pick(req.body, APPLICATION_UPDATE_FIELDS),
      { new: true, runValidators: true }
    );
    if (!application) {
      return res.status(404).json({ error: 'Candidatura não encontrada' });
    }
    return res.json(application);
  } catch (error) {
    return handleError(res, error, 'Erro ao atualizar candidatura');
  }
};

exports.remove = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    const application = await Application.findByIdAndDelete(id);
    if (!application) {
      return res.status(404).json({ error: 'Candidatura não encontrada' });
    }
    return res.json({ message: 'Candidatura removida com sucesso' });
  } catch (error) {
    return handleError(res, error, 'Erro ao remover candidatura');
  }
};
