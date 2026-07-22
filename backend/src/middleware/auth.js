const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
  console.log('🔍 Debug authenticateToken - URL:', req.url);
  console.log('🔍 Debug authenticateToken - Headers:', req.headers);
  
  const authHeader = req.headers['authorization'];
  console.log('🔍 Debug authenticateToken - Auth Header:', authHeader);
  
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
  console.log('🔍 Debug authenticateToken - Token:', token ? 'Presente' : 'Ausente');

  if (!token) {
    console.log('❌ Error: Token de acceso requerido');
    return res.status(401).json({ message: 'Token de acceso requerido' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'secreto', (err, user) => {
    if (err) {
      console.log('❌ Error: Token inválido o expirado', err.message);
      return res.status(403).json({ message: 'Token inválido o expirado' });
    }
    console.log('✅ Token válido - Usuario:', user);
    req.user = user;
    next();
  });
};

module.exports = authenticateToken; 