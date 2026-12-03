const campos = ['codigo', 'nombres', 'apellidos', 'correo', 'carrera', 'semestre'];
const form = document.getElementById('form');
const mensaje = document.getElementById('mensaje');
const buscar = document.getElementById('buscar');
const tabla = document.getElementById('tabla');
const btnGuardar = document.getElementById('btnGuardar');

let codigoEditando = null;

function mostrarMensaje(textos, tipo) {
  mensaje.replaceChildren();
  for (const t of [].concat(textos)) {
    const div = document.createElement('div');
    div.className = 'alert alert-' + tipo + ' py-2 mb-1';
    div.textContent = t;
    mensaje.appendChild(div);
  }
}

function celda(texto) {
  const td = document.createElement('td');
  td.textContent = texto;
  return td;
}

function boton(texto, clase, accion) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn btn-sm ' + clase + ' me-1';
  b.textContent = texto;
  b.addEventListener('click', accion);
  return b;
}

async function cargar() {
  const res = await fetch('/api/estudiantes?q=' + encodeURIComponent(buscar.value));
  const lista = await res.json();
  tabla.replaceChildren();

  for (const e of lista) {
    const tr = document.createElement('tr');
    for (const c of campos) tr.appendChild(celda(e[c]));

    const acciones = document.createElement('td');
    acciones.appendChild(boton('Editar', 'btn-outline-primary', () => editar(e)));
    acciones.appendChild(boton('Eliminar', 'btn-outline-danger', () => eliminar(e.codigo)));
    tr.appendChild(acciones);

    tabla.appendChild(tr);
  }
}

function editar(e) {
  for (const c of campos) document.getElementById(c).value = e[c];
  document.getElementById('codigo').readOnly = true;
  codigoEditando = e.codigo;
  btnGuardar.textContent = 'Actualizar';
}

function limpiarFormulario() {
  form.reset();
  document.getElementById('codigo').readOnly = false;
  codigoEditando = null;
  btnGuardar.textContent = 'Registrar';
}

async function eliminar(codigo) {
  if (!confirm('¿Eliminar al estudiante ' + codigo + '?')) return;
  await fetch('/api/estudiantes/' + encodeURIComponent(codigo), { method: 'DELETE' });
  mostrarMensaje('Estudiante eliminado', 'success');
  cargar();
}

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const datos = {};
  for (const c of campos) datos[c] = document.getElementById(c).value;

  const url = codigoEditando
    ? '/api/estudiantes/' + encodeURIComponent(codigoEditando)
    : '/api/estudiantes';

  const res = await fetch(url, {
    method: codigoEditando ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos)
  });

  const cuerpo = await res.json();
  if (!res.ok) return mostrarMensaje(cuerpo.errores, 'danger');

  mostrarMensaje(codigoEditando ? 'Estudiante actualizado' : 'Estudiante registrado', 'success');
  limpiarFormulario();
  cargar();
});

document.getElementById('btnCancelar').addEventListener('click', limpiarFormulario);
buscar.addEventListener('input', cargar);
cargar();