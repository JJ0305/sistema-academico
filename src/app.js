const express = require('express');
const path = require('path');

const CAMPOS = ['codigo', 'nombres', 'apellidos', 'correo', 'carrera', 'semestre'];
const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function crearApp() {
  const app = express();
  const estudiantes = new Map(); // almacenamiento en memoria

  app.use(express.json());
  app.use(express.static(path.join(__dirname, '..', 'public')));

  function validar(datos) {
    const errores = [];
    for (const campo of CAMPOS) {
      if (!datos[campo] || String(datos[campo]).trim() === '') {
        errores.push('El campo ' + campo + ' es obligatorio');
      }
    }
    if (datos.correo && !REGEX_CORREO.test(String(datos.correo).trim())) {
      errores.push('El correo no tiene un formato válido');
    }
    return errores;
  }

  function limpiar(datos) {
    const estudiante = {};
    for (const campo of CAMPOS) {
      estudiante[campo] = String(datos[campo] ?? '').trim();
    }
    return estudiante;
  }

  app.get('/health', (req, res) => res.json({ estado: 'ok' }));

  // Listar y buscar (por código o nombre)
  app.get('/api/estudiantes', (req, res) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    let lista = [...estudiantes.values()];
    if (q) {
      lista = lista.filter(
        (e) =>
          e.codigo.toLowerCase().includes(q) ||
          (e.nombres + ' ' + e.apellidos).toLowerCase().includes(q)
      );
    }
    res.json(lista);
  });

  // Registrar
  app.post('/api/estudiantes', (req, res) => {
    const errores = validar(req.body);
    if (errores.length) return res.status(400).json({ errores });

    const estudiante = limpiar(req.body);
    if (estudiantes.has(estudiante.codigo)) {
      return res.status(409).json({ errores: ['Ya existe un estudiante con ese código'] });
    }

    estudiantes.set(estudiante.codigo, estudiante);
    res.status(201).json(estudiante);
  });

  // Actualizar
  app.put('/api/estudiantes/:codigo', (req, res) => {
    const { codigo } = req.params;
    if (!estudiantes.has(codigo)) {
      return res.status(404).json({ errores: ['Estudiante no encontrado'] });
    }

    const datos = { ...req.body, codigo };
    const errores = validar(datos);
    if (errores.length) return res.status(400).json({ errores });

    const estudiante = limpiar(datos);
    estudiantes.set(codigo, estudiante);
    res.json(estudiante);
  });

  // Eliminar
  app.delete('/api/estudiantes/:codigo', (req, res) => {
    if (!estudiantes.delete(req.params.codigo)) {
      return res.status(404).json({ errores: ['Estudiante no encontrado'] });
    }
    res.status(204).send();
  });

  return app;
}

module.exports = crearApp;