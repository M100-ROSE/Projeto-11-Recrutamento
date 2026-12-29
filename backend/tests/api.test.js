const crypto = require('crypto');

jest.setTimeout(120000);

describe('Recrutamento - Estrutura do servidor', () => {
  it('deve exportar o app Express e a função de conexão MongoDB', () => {
    const { app, connectDb } = require('../server');
    expect(typeof app).toBe('function');
    expect(typeof connectDb).toBe('function');
  });
});

describe('Recrutamento - API Express com MongoDB', () => {
  const mongoose = require('mongoose');
  const { app, connectDb } = require('../server');
  const { createAdmin } = require('../scripts/create-admin');
  const { startMongo } = require('./helpers/mongo');

  let mongo;
  let server;
  let baseUrl;
  let token;

  const request = async (method, url, { payload, authToken = token } = {}) => {
    const headers = {};
    if (authToken) headers.authorization = `Bearer ${authToken}`;
    if (payload !== undefined) headers['content-type'] = 'application/json';
    const response = await fetch(`${baseUrl}${url}`, {
      method,
      headers,
      body: payload !== undefined ? JSON.stringify(payload) : undefined,
    });
    const text = await response.text();
    let result;
    try {
      result = text ? JSON.parse(text) : null;
    } catch (error) {
      result = text;
    }
    return { statusCode: response.status, result };
  };

  beforeAll(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
    mongo = await startMongo();
    await connectDb(mongo.uri);
    await mongoose.connection.dropDatabase();
    await createAdmin({ name: 'Admin Teste', email: 'admin@teste.com', password: 'senha123' });
    server = await new Promise((resolve, reject) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
      s.on('error', reject);
    });
    baseUrl = `http://127.0.0.1:${server.address().port}`;
    const login = await request('POST', '/api/auth/login', {
      authToken: null,
      payload: { email: 'admin@teste.com', password: 'senha123' },
    });
    expect(login.statusCode).toBe(200);
    token = login.result.token;
  });

  afterAll(async () => {
    if (server) await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
    if (mongo) await mongo.stop();
  });

  it('responde health, registra/autentica e protege rotas', async () => {
    const health = await request('GET', '/api/health');
    expect(health.statusCode).toBe(200);
    expect(health.result.status).toBe('online');

    const unauthorized = await request('GET', '/api/vagas', { authToken: null });
    expect(unauthorized.statusCode).toBe(401);
    expect(unauthorized.result.error).toBe('Token não fornecido');

    const invalid = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: { name: 'Sem Senha', email: 'sem@teste.com' },
    });
    expect(invalid.statusCode).toBe(400);

    const shortPassword = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: { name: 'Curto', email: 'curto@teste.com', password: '123' },
    });
    expect(shortPassword.statusCode).toBe(400);

    const registered = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: {
        name: 'Recrutador Teste',
        email: 'recrutador@teste.com',
        password: 'senha123',
        role: 'gerente',
      },
    });
    expect(registered.statusCode).toBe(201);
    expect(registered.result.token).toBeTruthy();
    expect(registered.result.user).toMatchObject({
      name: 'Recrutador Teste',
      email: 'recrutador@teste.com',
      role: 'cliente',
    });
    expect(registered.result.user.password).toBeUndefined();

    const duplicate = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: { name: 'Outro', email: 'recrutador@teste.com', password: 'senha123' },
    });
    expect(duplicate.statusCode).toBe(400);

    const wrongLogin = await request('POST', '/api/auth/login', {
      authToken: null,
      payload: { email: 'recrutador@teste.com', password: 'errada' },
    });
    expect(wrongLogin.statusCode).toBe(401);

    const missingLogin = await request('POST', '/api/auth/login', {
      authToken: null,
      payload: { email: 'recrutador@teste.com' },
    });
    expect(missingLogin.statusCode).toBe(400);

    const login = await request('POST', '/api/auth/login', {
      authToken: null,
      payload: { email: 'recrutador@teste.com', password: 'senha123' },
    });
    expect(login.statusCode).toBe(200);
    expect(login.result.token).toBeTruthy();

    const invalidToken = await request('GET', '/api/vagas', { authToken: 'invalido' });
    expect(invalidToken.statusCode).toBe(401);
  });

  it('nega acesso por papel e só admin altera papéis', async () => {
    const registered = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: {
        name: 'Cliente Invasor',
        email: 'cliente@teste.com',
        password: 'senha123',
        role: 'admin',
      },
    });
    expect(registered.statusCode).toBe(201);
    expect(registered.result.user.role).toBe('cliente');
    const clienteToken = registered.result.token;
    const clienteId = registered.result.user.id;

    // Cliente pode ver vagas, mas não dados internos nem escrever.
    expect((await request('GET', '/api/vagas', { authToken: clienteToken })).statusCode).toBe(200);
    expect((await request('GET', '/api/candidatos', { authToken: clienteToken })).statusCode).toBe(403);
    expect((await request('GET', '/api/candidaturas', { authToken: clienteToken })).statusCode).toBe(403);
    expect((await request('GET', '/api/estoque', { authToken: clienteToken })).statusCode).toBe(403);
    expect(
      (await request('POST', '/api/vagas', {
        authToken: clienteToken,
        payload: { title: 'Bloqueada', description: 'Não deve criar' },
      })).statusCode
    ).toBe(403);

    const selfPromote = await request('PUT', `/api/auth/users/${clienteId}/role`, {
      authToken: clienteToken,
      payload: { role: 'admin' },
    });
    expect(selfPromote.statusCode).toBe(403);

    const adminPromote = await request('PUT', `/api/auth/users/${clienteId}/role`, {
      payload: { role: 'funcionario' },
    });
    expect(adminPromote.statusCode).toBe(200);
    expect(adminPromote.result.role).toBe('funcionario');
  });

  it('executa CRUD de vagas', async () => {
    const missing = await request('POST', '/api/vagas', {
      payload: { title: 'Sem descrição' },
    });
    expect(missing.statusCode).toBe(400);

    const created = await request('POST', '/api/vagas', {
      payload: {
        title: 'Desenvolvedor Node.js',
        description: 'Desenvolvimento de APIs REST',
        company: 'Empresa Teste',
        location: 'Remoto',
        type: 'CLT',
        salary: 8000,
        requirements: ['Node.js', 'MongoDB'],
        benefits: ['Plano de saúde'],
        status: 'aberta',
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.title).toBe('Desenvolvedor Node.js');
    expect(created.result.requirements).toEqual(['Node.js', 'MongoDB']);
    const jobId = created.result._id;

    const list = await request('GET', '/api/vagas?status=aberta');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === jobId)).toBe(true);

    const invalidId = await request('GET', '/api/vagas/nao-e-id');
    expect(invalidId.statusCode).toBe(400);

    const byId = await request('GET', `/api/vagas/${jobId}`);
    expect(byId.statusCode).toBe(200);
    expect(byId.result.company).toBe('Empresa Teste');

    const updated = await request('PUT', `/api/vagas/${jobId}`, {
      payload: { title: 'Desenvolvedor Node.js Sênior', salary: 10000, status: 'fechada' },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.title).toBe('Desenvolvedor Node.js Sênior');
    expect(updated.result.status).toBe('fechada');

    const invalidType = await request('PUT', `/api/vagas/${jobId}`, {
      payload: { type: 'Freelance' },
    });
    expect(invalidType.statusCode).toBe(400);

    const removed = await request('DELETE', `/api/vagas/${jobId}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/vagas/${jobId}`);
    expect(notFound.statusCode).toBe(404);
  });

  it('executa CRUD de candidatos', async () => {
    const missing = await request('POST', '/api/candidatos', {
      payload: { name: 'Sem email' },
    });
    expect(missing.statusCode).toBe(400);

    const created = await request('POST', '/api/candidatos', {
      payload: {
        name: 'João Candidato',
        email: 'joao@teste.com',
        phone: '11999999999',
        skills: ['JavaScript', 'Node.js'],
        experience: 3,
        status: 'ativo',
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.name).toBe('João Candidato');
    expect(created.result.skills).toEqual(['JavaScript', 'Node.js']);
    const candidateId = created.result._id;

    const duplicate = await request('POST', '/api/candidatos', {
      payload: { name: 'Outro João', email: 'joao@teste.com' },
    });
    expect(duplicate.statusCode).toBe(400);

    const list = await request('GET', '/api/candidatos?status=ativo');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === candidateId)).toBe(true);

    const invalidId = await request('GET', '/api/candidatos/nao-e-id');
    expect(invalidId.statusCode).toBe(400);

    const byId = await request('GET', `/api/candidatos/${candidateId}`);
    expect(byId.statusCode).toBe(200);
    expect(byId.result.email).toBe('joao@teste.com');

    const updated = await request('PUT', `/api/candidatos/${candidateId}`, {
      payload: { name: 'João Silva', experience: 4, status: 'inativo' },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.name).toBe('João Silva');
    expect(updated.result.experience).toBe(4);
    expect(updated.result.status).toBe('inativo');

    const invalidExperience = await request('PUT', `/api/candidatos/${candidateId}`, {
      payload: { experience: -1 },
    });
    expect(invalidExperience.statusCode).toBe(400);

    const removed = await request('DELETE', `/api/candidatos/${candidateId}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/candidatos/${candidateId}`);
    expect(notFound.statusCode).toBe(404);
  });

  it('executa CRUD de candidaturas vinculando vaga e candidato', async () => {
    const job = await request('POST', '/api/vagas', {
      payload: {
        title: 'Analista de Testes',
        description: 'Testes de API e UI',
        company: 'Empresa Teste',
      },
    });
    expect(job.statusCode).toBe(201);
    const jobId = job.result._id;

    const candidate = await request('POST', '/api/candidatos', {
      payload: { name: 'Maria Candidata', email: 'maria@teste.com' },
    });
    expect(candidate.statusCode).toBe(201);
    const candidateId = candidate.result._id;

    const missing = await request('POST', '/api/candidaturas', {
      payload: { job: jobId },
    });
    expect(missing.statusCode).toBe(400);

    const invalidIds = await request('POST', '/api/candidaturas', {
      payload: { job: 'invalido', candidate: 'invalido' },
    });
    expect(invalidIds.statusCode).toBe(400);

    const missingJob = await request('POST', '/api/candidaturas', {
      payload: {
        job: new mongoose.Types.ObjectId().toString(),
        candidate: candidateId,
      },
    });
    expect(missingJob.statusCode).toBe(404);

    const missingCandidate = await request('POST', '/api/candidaturas', {
      payload: {
        job: jobId,
        candidate: new mongoose.Types.ObjectId().toString(),
      },
    });
    expect(missingCandidate.statusCode).toBe(404);

    const created = await request('POST', '/api/candidaturas', {
      payload: { job: jobId, candidate: candidateId, message: 'Tenho interesse na vaga' },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.job).toBe(jobId);
    expect(created.result.candidate).toBe(candidateId);
    expect(created.result.status).toBe('pendente');
    const applicationId = created.result._id;

    const duplicate = await request('POST', '/api/candidaturas', {
      payload: { job: jobId, candidate: candidateId },
    });
    expect(duplicate.statusCode).toBe(400);

    const list = await request('GET', `/api/candidaturas?job=${jobId}`);
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === applicationId)).toBe(true);
    expect(list.result[0].job.title).toBe('Analista de Testes');
    expect(list.result[0].candidate.name).toBe('Maria Candidata');

    const invalidFilter = await request('GET', '/api/candidaturas?job=invalido');
    expect(invalidFilter.statusCode).toBe(400);

    const invalidId = await request('GET', '/api/candidaturas/nao-e-id');
    expect(invalidId.statusCode).toBe(400);

    const byId = await request('GET', `/api/candidaturas/${applicationId}`);
    expect(byId.statusCode).toBe(200);
    expect(byId.result.candidate.email).toBe('maria@teste.com');

    const updated = await request('PUT', `/api/candidaturas/${applicationId}`, {
      payload: { status: 'aceita', message: 'Aprovada para entrevista' },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.status).toBe('aceita');
    expect(updated.result.message).toBe('Aprovada para entrevista');

    const invalidStatus = await request('PUT', `/api/candidaturas/${applicationId}`, {
      payload: { status: 'contratada' },
    });
    expect(invalidStatus.statusCode).toBe(400);

    const removed = await request('DELETE', `/api/candidaturas/${applicationId}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/candidaturas/${applicationId}`);
    expect(notFound.statusCode).toBe(404);

    await request('DELETE', `/api/candidatos/${candidateId}`);
    await request('DELETE', `/api/vagas/${jobId}`);
  });

  it('executa CRUD e movimentação de estoque', async () => {
    const invalid = await request('POST', '/api/estoque', {
      payload: { name: 'Sem SKU' },
    });
    expect(invalid.statusCode).toBe(400);

    const created = await request('POST', '/api/estoque', {
      payload: {
        name: 'Headset',
        sku: 'HEA-001',
        quantity: 2,
        minQuantity: 5,
        category: 'eletronico',
        price: 150,
      },
    });
    expect(created.statusCode).toBe(201);
    const itemId = created.result._id;

    const lowStock = await request('GET', '/api/estoque?lowStock=true');
    expect(lowStock.statusCode).toBe(200);
    expect(lowStock.result.some((item) => item._id === itemId)).toBe(true);

    const byId = await request('GET', `/api/estoque/${itemId}`);
    expect(byId.statusCode).toBe(200);

    const updated = await request('PUT', `/api/estoque/${itemId}`, {
      payload: { name: 'Headset com microfone', price: 180 },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.name).toBe('Headset com microfone');
    expect(updated.result.price).toBe(180);

    const stock = await request('PUT', `/api/estoque/${itemId}/stock`, {
      payload: { quantity: 10 },
    });
    expect(stock.statusCode).toBe(200);
    expect(stock.result.quantity).toBe(10);

    const invalidStock = await request('PUT', `/api/estoque/${itemId}/stock`, {
      payload: { quantity: -1 },
    });
    expect(invalidStock.statusCode).toBe(400);

    const missingStock = await request('PUT', `/api/estoque/${itemId}/stock`, {
      payload: {},
    });
    expect(missingStock.statusCode).toBe(400);

    const removed = await request('DELETE', `/api/estoque/${itemId}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/estoque/${itemId}`);
    expect(notFound.statusCode).toBe(404);
  });
});
