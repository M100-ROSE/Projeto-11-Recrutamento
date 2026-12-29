const Job = require('../models/jobModel');
const { isValidObjectId, pick, handleError } = require('../utils/http');

const JOB_FIELDS = [
  'title',
  'description',
  'company',
  'location',
  'type',
  'salary',
  'requirements',
  'benefits',
  'status',
];

exports.getAll = async (req, res) => {
  try {
    const { status } = req.query;
    const query = {};
    if (status) query.status = status;

    const jobs = await Job.find(query).sort({ title: 1 });
    return res.json(jobs);
  } catch (error) {
    return handleError(res, error, 'Erro ao listar vagas');
  }
};

exports.getById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    const job = await Job.findById(id);
    if (!job) {
      return res.status(404).json({ error: 'Vaga não encontrada' });
    }
    return res.json(job);
  } catch (error) {
    return handleError(res, error, 'Erro ao buscar vaga');
  }
};

exports.create = async (req, res) => {
  try {
    const job = new Job(pick(req.body, JOB_FIELDS));
    const saved = await job.save();
    return res.status(201).json(saved);
  } catch (error) {
    return handleError(res, error, 'Erro ao criar vaga');
  }
};

exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    const job = await Job.findByIdAndUpdate(id, pick(req.body, JOB_FIELDS), {
      new: true,
      runValidators: true,
    });
    if (!job) {
      return res.status(404).json({ error: 'Vaga não encontrada' });
    }
    return res.json(job);
  } catch (error) {
    return handleError(res, error, 'Erro ao atualizar vaga');
  }
};

exports.remove = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    const job = await Job.findByIdAndDelete(id);
    if (!job) {
      return res.status(404).json({ error: 'Vaga não encontrada' });
    }
    return res.json({ message: 'Vaga removida com sucesso' });
  } catch (error) {
    return handleError(res, error, 'Erro ao remover vaga');
  }
};
