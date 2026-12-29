const ROLES = ['admin', 'gerente', 'funcionario', 'cliente'];

function requireRole(...allowed) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Token não fornecido' });
    }
    if (!allowed.includes(req.user.role)) {
      return res.status(403).json({ error: 'Acesso negado' });
    }
    return next();
  };
}

module.exports = { requireRole, ROLES };
