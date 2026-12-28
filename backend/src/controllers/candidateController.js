const Candidate = require('../models/candidateModel');
const { isValidObjectId, pick, handleError } = require('../utils/http');

const CANDIDATE_FIELDS = ['name', 'email', 'phone', 'skills', 'experience', 'cv', 'status'];

exports.getAll = async (req, res) => {
  try {
    const { status } = req.query;
    const query = {};
    if (status) query.status = status;

    const candidates = await Candidate.find(query).sort({ name: 1 });
    return res.json(candidates);
  } catch (error) {
    return handleError(res, error, 'Erro ao listar candidatos');
  }
};

exports.getById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    const candidate = await Candidate.findById(id);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidato não encontrado' });
    }
    return res.json(candidate);
  } catch (error) {
    return handleError(res, error, 'Erro ao buscar candidato');
  }
};

exports.create = async (req, res) => {
  try {
    const candidate = new Candidate(pick(req.body, CANDIDATE_FIELDS));
    const saved = await candidate.save();
    return res.status(201).json(saved);
  } catch (error) {
    return handleError(res, error, 'Erro ao criar candidato');
  }
};

exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    const candidate = await Candidate.findByIdAndUpdate(
      id,
      pick(req.body, CANDIDATE_FIELDS),
      { new: true, runValidators: true }
    );
    if (!candidate) {
      return res.status(404).json({ error: 'Candidato não encontrado' });
    }
    return res.json(candidate);
  } catch (error) {
    return handleError(res, error, 'Erro ao atualizar candidato');
  }
};

exports.remove = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    const candidate = await Candidate.findByIdAndDelete(id);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidato não encontrado' });
    }
    return res.json({ message: 'Candidato removido com sucesso' });
  } catch (error) {
    return handleError(res, error, 'Erro ao remover candidato');
  }
};
