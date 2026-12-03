const request = require('supertest');
const crearApp = require('../src/app');

const estudiante = {
  codigo: 'U2024001',
  nombres: 'Ana María',
  apellidos: 'Torres Díaz',
  correo: 'ana.torres@universidad.edu.pe',
  carrera: 'Ingeniería de Software',
  semestre: '5'
};

describe('API de estudiantes', () => {
  let app;

  beforeEach(() => {
    app = crearApp();
  });

  test('registra un estudiante', async () => {
    const res = await request(app).post('/api/estudiantes').send(estudiante);
    expect(res.status).toBe(201);
    expect(res.body.codigo).toBe('U2024001');
  });

  test('lista los estudiantes registrados', async () => {
    await request(app).post('/api/estudiantes').send(estudiante);
    const res = await request(app).get('/api/estudiantes');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });

  test('busca por código y por nombre', async () => {
    await request(app).post('/api/estudiantes').send(estudiante);
    const porCodigo = await request(app).get('/api/estudiantes?q=u2024');
    const porNombre = await request(app).get('/api/estudiantes?q=torres');
    const sinResultado = await request(app).get('/api/estudiantes?q=zzz');
    expect(porCodigo.body).toHaveLength(1);
    expect(porNombre.body).toHaveLength(1);
    expect(sinResultado.body).toHaveLength(0);
  });

  test('actualiza un estudiante', async () => {
    await request(app).post('/api/estudiantes').send(estudiante);
    const res = await request(app)
      .put('/api/estudiantes/U2024001')
      .send({ ...estudiante, carrera: 'Ingeniería de Sistemas' });
    expect(res.status).toBe(200);
    expect(res.body.carrera).toBe('Ingeniería de Sistemas');
  });

  test('elimina un estudiante', async () => {
    await request(app).post('/api/estudiantes').send(estudiante);
    const res = await request(app).delete('/api/estudiantes/U2024001');
    expect(res.status).toBe(204);
    const lista = await request(app).get('/api/estudiantes');
    expect(lista.body).toHaveLength(0);
  });

  test('rechaza campos obligatorios vacíos', async () => {
    const res = await request(app)
      .post('/api/estudiantes')
      .send({ ...estudiante, nombres: '' });
    expect(res.status).toBe(400);
    expect(res.body.errores[0]).toMatch(/nombres/);
  });

  test('rechaza un correo con formato inválido', async () => {
    const res = await request(app)
      .post('/api/estudiantes')
      .send({ ...estudiante, correo: 'correo-invalido' });
    expect(res.status).toBe(400);
  });

  test('rechaza un código duplicado', async () => {
    await request(app).post('/api/estudiantes').send(estudiante);
    const res = await request(app).post('/api/estudiantes').send(estudiante);
    expect(res.status).toBe(409);
  });

  test('el endpoint /health responde ok', async () => {
    const res = await request(app).get('/health');
    expect(res.body.estado).toBe('ok');
  });

  test('rechaza un estudiante sin semestre', async () => {
    const res = await request(app)
        .post('/api/estudiantes')
        .send({ ...estudiante, semestre: '' });
    expect(res.status).toBe(400);
    });
});