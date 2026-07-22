const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();
const pool = require('./config/db');
const usuariosRoutes = require('./routes/usuarios');
const especialidadesRoutes = require('./routes/especialidades');
const profesionalesRoutes = require('./routes/profesionales');
const diasRoutes = require('./routes/dias');
const horariosRoutes = require('./routes/horarios');
const turnosRoutes = require('./routes/turnos');
const usuariosInternosRoutes = require('./routes/usuarios_internos');
const ingresosGuardiaRoutes = require('./routes/ingresos_guardia');
const consultasMedicasRoutes = require('./routes/consultas_medicas');
const alergiasRoutes = require('./routes/alergias');
const ecgRoutes = require('./routes/ecg');
const internacionesRoutes = require('./routes/internaciones');
const cirugiasRoutes = require('./routes/cirugias');
const donantesRoutes = require('./routes/donantes');
const vacunacionRoutes = require('./routes/vacunacion');
const farmaciaRoutes = require('./routes/farmacia');
const recetasRoutes = require('./routes/recetas');
const medicoRoutes = require('./routes/medico');
const laboratorioRoutes = require('./routes/laboratorio');
const ordenesLaboratorioRoutes = require('./routes/ordenesLaboratorio');
const imagenesRoutes = require('./routes/imagenes');
const ordenesImagenesRoutes = require('./routes/ordenesImagenes');
const enfermeriaGuardiaRoutes = require('./routes/enfermeriaGuardia');
const medicoGuardiaRoutes = require('./routes/medicoGuardia');
const camasObservacionRoutes = require('./routes/camasObservacion');
const medicosUtiRoutes = require('./routes/medicosUti');
const ingresoUtiRoutes = require('./routes/ingresoUti');
const capsRoutes = require('./routes/caps');
const modosProfesionalRoutes = require('./routes/modosProfesional');
const sistemasModosRoutes = require('./routes/sistemasModos');
const maternidadRoutes = require('./routes/maternidad');
const estadisticasRoutes = require('./routes/estadisticas');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Servir archivos estáticos para las imágenes subidas
app.use('/uploads', express.static('uploads'));

// Servir archivos estáticos para ECGs
app.use('/ecg', express.static('ecg'));

// Ruta de prueba para verificar conexión
app.get('/api/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({ status: 'ok', time: result.rows[0].now });
  } catch (error) {
    res.status(500).json({ status: 'error', error: error.message });
  }
});

app.use('/api/usuarios', usuariosRoutes);
app.use('/api/especialidades', especialidadesRoutes);
app.use('/api/profesionales', profesionalesRoutes);
app.use('/api/dias', diasRoutes);
app.use('/api/horarios', horariosRoutes);
app.use('/api/turnos', turnosRoutes);
app.use('/api/usuarios-internos', usuariosInternosRoutes);
app.use('/api/ingresos-guardia', ingresosGuardiaRoutes);
app.use('/api/consultas-medicas', consultasMedicasRoutes);
app.use('/api/alergias', alergiasRoutes);
app.use('/api/ecg', ecgRoutes);
app.use('/api/internaciones', internacionesRoutes);
app.use('/api/cirugias', cirugiasRoutes);
app.use('/api/donantes', donantesRoutes);
app.use('/api/vacunacion', vacunacionRoutes);
app.use('/api/farmacia', farmaciaRoutes);
app.use('/api/recetas', recetasRoutes);
app.use('/api/medico', medicoRoutes);
app.use('/api/laboratorio', laboratorioRoutes);
app.use('/api/ordenes-laboratorio', ordenesLaboratorioRoutes);
app.use('/api/imagenes', imagenesRoutes);
app.use('/api/ordenes-imagenes', ordenesImagenesRoutes);
app.use('/api/enfermeria-guardia', enfermeriaGuardiaRoutes);
app.use('/api/medico-guardia', medicoGuardiaRoutes);
app.use('/api/camas-observacion', camasObservacionRoutes);
app.use('/api/medicos-uti', medicosUtiRoutes);
app.use('/api/ingreso-uti', ingresoUtiRoutes);
app.use('/api/caps', capsRoutes);
app.use('/api/profesional', modosProfesionalRoutes);
app.use('/api/sistemas', sistemasModosRoutes);
app.use('/api/maternidad', maternidadRoutes);
app.use('/api/estadisticas', estadisticasRoutes);

// Producción: servir el frontend compilado (Vite → dist)
const frontendDist = path.resolve(__dirname, '../../frontend/dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get(/^(?!\/api)(?!\/uploads)(?!\/ecg).*/, (req, res) => {
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
  console.log(`Frontend estático: ${frontendDist}`);
}

const HOST = process.env.HOST || '0.0.0.0';
app.listen(PORT, HOST, () => {
  console.log(`Servidor corriendo en http://${HOST}:${PORT}`);
}); 