const express = require('express');
const router = express.Router();
const { registrarUsuario, loginUsuario, perfilUsuario, buscarUsuarios } = require('../controllers/usuariosController');
const jwt = require('jsonwebtoken');

// Ruta para registrar usuario
router.post('/registrar', registrarUsuario);

// Ruta para login de usuario
router.post('/login', loginUsuario);

// Middleware para autenticar JWT
function authMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ message: 'Token requerido' });
  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Token inválido' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secreto');
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token inválido' });
  }
}

// Ruta para obtener perfil de usuario autenticado
router.get('/perfil', authMiddleware, perfilUsuario);

// Ruta para registrar usuario desde el panel interno (requiere autenticación)
router.post('/registrar-interno', authMiddleware, registrarUsuario);

// GET /api/usuarios/pendientes - Listar usuarios pendientes de aprobación
router.get('/pendientes', authMiddleware, async (req, res) => {
  try {
    const result = await require('../config/db').query(
      'SELECT id, nombre_completo, dni, email, usuario, fecha_nacimiento, direccion, obra_social, telefono FROM usuarios WHERE estado = $1',
      ['pendiente']
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PATCH /api/usuarios/aprobar/:id - Aprobar usuario
router.patch('/aprobar/:id', authMiddleware, async (req, res) => {
  try {
    const id = req.params.id;
    await require('../config/db').query(
      'UPDATE usuarios SET estado = $1 WHERE id = $2',
      ['aprobado', id]
    );
    res.json({ success: true, message: 'Usuario aprobado' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PATCH /api/usuarios/rechazar/:id - Rechazar usuario
router.patch('/rechazar/:id', authMiddleware, async (req, res) => {
  try {
    const id = req.params.id;
    await require('../config/db').query(
      'UPDATE usuarios SET estado = $1 WHERE id = $2',
      ['rechazado', id]
    );
    res.json({ success: true, message: 'Usuario rechazado' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/usuarios/buscar?termino=valor - Buscar pacientes por DNI o nombre
router.get('/buscar', authMiddleware, buscarUsuarios);

// GET /api/usuarios/buscar-exacto?query=valor - Buscar usuario por DNI, usuario o email (exacto)
router.get('/buscar-exacto', authMiddleware, async (req, res) => {
  const { query } = req.query;
  if (!query) return res.status(400).json({ error: 'Falta el parámetro de búsqueda' });
  try {
    const result = await require('../config/db').query(
      'SELECT * FROM usuarios WHERE dni = $1 OR usuario = $1 OR email = $1 LIMIT 1',
      [query]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'No encontrado' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/usuarios/:id - Editar datos de un paciente
router.patch('/:id', authMiddleware, async (req, res) => {
  const id = req.params.id;
  const {
    nombre_completo,
    dni,
    sexo,
    fecha_nacimiento,
    direccion,
    obra_social,
    telefono,
    email,
    usuario
  } = req.body;
  try {
    const result = await require('../config/db').query(
      `UPDATE usuarios SET
        nombre_completo = $1,
        dni = $2,
        sexo = $3,
        fecha_nacimiento = $4,
        direccion = $5,
        obra_social = $6,
        telefono = $7,
        email = $8,
        usuario = $9
      WHERE id = $10
      RETURNING *`,
      [nombre_completo, dni, sexo, fecha_nacimiento, direccion, obra_social, telefono, email, usuario, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Paciente no encontrado' });
    res.json({ success: true, usuario: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/usuarios?search=valor - Búsqueda parcial por nombre, DNI, usuario o email
// O GET /api/usuarios?rol=valor - Filtrar por rol
router.get('/', async (req, res) => {
  const { search, rol } = req.query;
  const pool = require('../config/db');

  try {
    if (rol) {
      // Filtrar por rol
      const result = await pool.query(
        'SELECT id, nombre_completo, dni, rol FROM usuarios WHERE rol = $1 AND estado = $2 ORDER BY nombre_completo ASC',
        [rol, 'aprobado']
      );
      return res.json(result.rows);
    }

    if (search) {
      // Búsqueda parcial
      const result = await pool.query(
        `SELECT * FROM usuarios
         WHERE (LOWER(nombre_completo) LIKE LOWER($1)
            OR dni LIKE $1
            OR LOWER(usuario) LIKE LOWER($1)
            OR LOWER(email) LIKE LOWER($1))
         ORDER BY nombre_completo
         LIMIT 10`,
        [`%${search}%`]
      );
      return res.json(result.rows);
    }
    
    // Si no hay parámetros, podríamos devolver todos o un error. Por ahora, un error.
    return res.status(400).json({ error: 'Falta el parámetro de búsqueda (search) o filtro (rol)' });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/usuarios/:id - Obtener usuario por ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await require('../config/db').query(
      'SELECT * FROM usuarios WHERE id = $1',
      [id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Usuario no encontrado' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/usuarios/:id/resumen - Resumen clínico del paciente
router.get('/:id/resumen', async (req, res) => {
  const { id } = req.params;
  const pool = require('../config/db');
  try {
    // 1. Alergias
    const alergiasResult = await pool.query(
      `SELECT descripcion FROM alergias_paciente WHERE paciente_id = $1 ORDER BY fecha_registro DESC`,
      [id]
    );
    // 2. Última consulta médica
    const consultaResult = await pool.query(
      `SELECT c.fecha, c.motivo_consulta, c.diagnostico, p.nombre AS profesional_nombre
       FROM consultas_medicas c
       JOIN profesionales p ON c.profesional_id = p.id
       WHERE c.paciente_id = $1
       ORDER BY c.fecha DESC
       LIMIT 1`,
      [id]
    );
    // 3. Último ingreso por guardia
    const ingresoResult = await pool.query(
      `SELECT ig.fecha_ingreso, ig.motivo_consulta, ig.estado, mg.nombre AS medico_guardia
       FROM ingresos_guardia ig
       LEFT JOIN medicos_guardia mg ON ig.medico_id = mg.id
       WHERE ig.usuario_id = $1
       ORDER BY ig.fecha_ingreso DESC
       LIMIT 1`,
      [id]
    );

    // 4. Última internación
    const internacionResult = await pool.query(
      `SELECT i.fecha_ingreso, i.motivo_ingreso, i.estado
       FROM internaciones i
       WHERE i.paciente_id = $1
       ORDER BY i.fecha_ingreso DESC
       LIMIT 1`,
      [id]
    );

    // 5. Última cirugía (con nombres de cirujano y anestesista)
    const cirugiaResult = await pool.query(
      `SELECT c.fecha_programada, c.hora_programada, c.procedimiento, c.estado, c.quirofano, 
              c.cirujano_id, p1.nombre AS cirujano_nombre, 
              c.anestesista_id, p2.nombre AS anestesista_nombre, 
              c.informe_quirurgico
       FROM cirugias c
       LEFT JOIN profesionales p1 ON c.cirujano_id = p1.id
       LEFT JOIN profesionales p2 ON c.anestesista_id = p2.id
       WHERE c.paciente_id = $1
       ORDER BY c.fecha_programada DESC, c.hora_programada DESC
       LIMIT 1`,
      [id]
    );

    res.json({
      alergias: alergiasResult.rows.map(a => a.descripcion),
      ultima_consulta: consultaResult.rows[0] || null,
      ultimo_ingreso_guardia: ingresoResult.rows[0] || null,
      ultima_internacion: internacionResult.rows[0] || null,
      ultima_cirugia: cirugiaResult.rows[0] || null
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router; 