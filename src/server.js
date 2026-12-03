const crearApp = require('./app');

const PORT = process.env.PORT || 8080;
crearApp().listen(PORT, () => {
  console.log('Sistema Académico escuchando en el puerto ' + PORT);
});