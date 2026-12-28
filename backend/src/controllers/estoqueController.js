const Inventory = require('../models/inventoryModel');
const { isValidObjectId, pick, handleError } = require('../utils/http');

const INVENTORY_FIELDS = [
  'name',
  'sku',
  'quantity',
  'minQuantity',
  'maxQuantity',
  'unit',
  'category',
  'price',
  'supplier',
  'status',
];

exports.getAll = async (req, res) => {
  try {
    const { category, lowStock } = req.query;
    const query = {};
    if (category) query.category = category;

    const inventories = await Inventory.find(query).sort({ name: 1 });
    if (lowStock === 'true') {
      return res.json(inventories.filter((item) => item.quantity <= item.minQuantity));
    }
    return res.json(inventories);
  } catch (error) {
    return handleError(res, error, 'Erro ao listar itens');
  }
};

exports.getById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    const item = await Inventory.findById(id);
    if (!item) {
      return res.status(404).json({ error: 'Item não encontrado' });
    }
    return res.json(item);
  } catch (error) {
    return handleError(res, error, 'Erro ao buscar item');
  }
};

exports.create = async (req, res) => {
  try {
    const item = new Inventory(pick(req.body, INVENTORY_FIELDS));
    const saved = await item.save();
    return res.status(201).json(saved);
  } catch (error) {
    return handleError(res, error, 'Erro ao criar item');
  }
};

exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    const item = await Inventory.findByIdAndUpdate(
      id,
      pick(req.body, INVENTORY_FIELDS),
      { new: true, runValidators: true }
    );
    if (!item) {
      return res.status(404).json({ error: 'Item não encontrado' });
    }
    return res.json(item);
  } catch (error) {
    return handleError(res, error, 'Erro ao atualizar item');
  }
};

exports.remove = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    const item = await Inventory.findByIdAndDelete(id);
    if (!item) {
      return res.status(404).json({ error: 'Item não encontrado' });
    }
    return res.json({ message: 'Item removido com sucesso' });
  } catch (error) {
    return handleError(res, error, 'Erro ao remover item');
  }
};

exports.updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    const { quantity } = req.body || {};
    if (quantity === undefined || quantity === null || quantity === '') {
      return res.status(400).json({ error: 'Quantidade é obrigatória' });
    }
    const numericQuantity = Number(quantity);
    if (!Number.isFinite(numericQuantity) || numericQuantity < 0) {
      return res.status(400).json({ error: 'Quantidade deve ser um número não negativo' });
    }

    const item = await Inventory.findById(id);
    if (!item) {
      return res.status(404).json({ error: 'Item não encontrado' });
    }

    item.quantity = numericQuantity;
    item.lastStockUpdate = new Date();
    const saved = await item.save();
    return res.json(saved);
  } catch (error) {
    return handleError(res, error, 'Erro ao atualizar estoque');
  }
};
