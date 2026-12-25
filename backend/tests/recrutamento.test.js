const fs = require('fs');
const path = require('path');
const Job = require('../src/models/jobModel');

const src = path.join(__dirname, '..', 'src');

describe('Recrutamento - Vagas', () => {
  it('deve conter models, controllers e rotas de vagas e candidatos', () => {
    [
      'models/jobModel.js',
      'models/candidateModel.js',
      'controllers/jobController.js',
      'controllers/candidateController.js',
      'routes/jobs.js',
      'routes/candidates.js',
    ].forEach((f) => expect(fs.existsSync(path.join(src, f))).toBe(true));
  });

  it('deve rejeitar vaga sem título ou descrição', () => {
    const error = new Job({}).validateSync();
    expect(error.errors.title).toBeDefined();
    expect(error.errors.description).toBeDefined();
  });

  it('deve aceitar vaga válida com status padrão aberta', () => {
    const job = new Job({ title: 'Dev Node.js', description: 'Desenvolvimento de APIs' });
    expect(job.validateSync()).toBeUndefined();
    expect(job.status).toBe('aberta');
  });

  it('controllers devem exportar funções', () => {
    expect(typeof require('../src/controllers/jobController').getAll).toBe('function');
    expect(Object.keys(require('../src/controllers/candidateController')).length).toBeGreaterThan(0);
  });

  it('rotas de vagas e candidatos devem ser routers do Express', () => {
    expect(typeof require('../src/routes/jobs')).toBe('function');
    expect(typeof require('../src/routes/candidates')).toBe('function');
  });
});
