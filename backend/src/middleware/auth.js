const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../utils/jwtSecret');
const User = require('../models/userModel');

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token não fornecido' });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ error: 'Token não fornecido' });
  }

  let secret;
  try {
    secret = getJwtSecret();
  } catch (error) {
    return res.status(500).json({ error: 'JWT_SECRET não configurado' });
  }

  try {
    const payload = jwt.verify(token, secret);
    const user = await User.findById(payload.id).select('_id name email role');
    if (!user) {
      return res.status(401).json({ error: 'Token inválido ou expirado' });
    }
    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    };
    return next();
  } catch (error) {
    return res.status(401).json({ error: 'Token inválido ou expirado' });
  }
};

module.exports = authMiddleware;
