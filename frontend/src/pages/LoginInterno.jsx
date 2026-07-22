import React, { useState } from 'react';
import { Box, Button, TextField, Typography, Paper, Alert } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import styles from './Login.module.css';

export default function LoginInterno() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ usuario: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    console.log('🔑 LOGIN: Iniciando login con:', formData);
    try {
      const response = await fetch('/api/usuarios-internos/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      console.log('🔑 LOGIN: Response status:', response.status);
      const data = await response.json();
      console.log('🔑 LOGIN: Response data:', data);
      if (response.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('rol', data.rol);
        localStorage.setItem('nombre_completo', data.nombre_completo);
        localStorage.setItem('id', data.id);

        // Redirigir según el rol
        const rol = data.rol?.toLowerCase();
        console.log('🎯 Rol obtenido:', rol);
        switch (rol) {
          case 'admin':
          case 'administrativo':
            navigate('/admin/dashboard');
            break;
          case 'sistemas':
            navigate('/sistemas/dashboard');
            break;
          case 'admguardia':
            navigate('/guardia/dashboard');
            break;
          case 'medico':
          case 'medico/a':
          case 'médico':
          case 'médico/a':
          case 'medico_guardia':
          case 'medico_terapia':
          case 'enfermeria_uti':
          case 'internacion':
            // SIEMPRE van a selección de modo
            console.log('🎭 Redirigiendo a selección de modo para rol:', rol);
            navigate('/seleccion-modo');
            break;
          case 'quirofano':
            navigate('/quirofano/dashboard');
            break;
          case 'hemoterapia':
            navigate('/hemoterapia/dashboard');
            break;
          case 'laboratorio':
            navigate('/laboratorio/dashboard');
            break;
          case 'imagenes':
            navigate('/imagenes/dashboard');
            break;
          case 'enfermeria_guardia':
            navigate('/enfermeria-guardia/dashboard');
            break;
          case 'vacunacion':
            navigate('/vacunacion/dashboard');
            break;
          case 'farmacia':
            navigate('/farmacia/dashboard');
            break;
          case 'maternidad':
            navigate('/maternidad/dashboard');
            break;
          case 'estadistica':
            navigate('/estadistica/dashboard');
            break;
          // Agrega más roles aquí si es necesario
          default:
            // Redirigir a un dashboard por defecto o mostrar un error
            setError('Rol de usuario no reconocido.');
            // Opcional: Cerrar sesión si el rol no es válido
            localStorage.removeItem('token');
            localStorage.removeItem('rol');
            localStorage.removeItem('nombre_completo');
            break;
        }
      } else {
        setError(data.message || 'Error al iniciar sesión');
      }
    } catch (error) {
      console.error('🔑 LOGIN: Error completo:', error);
      setError('Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className={styles.background}>
      <Paper elevation={6} className={styles.paper}>
        <Typography variant="h5" fontWeight={700} color="primary" gutterBottom>
          Portal Interno - Hospital Eva Perón
        </Typography>
        <Typography variant="subtitle1" gutterBottom>
          Ingreso para personal del hospital
        </Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
          <TextField
            label="Usuario"
            name="usuario"
            type="text"
            variant="outlined"
            margin="normal"
            fullWidth
            autoComplete="username"
            value={formData.usuario}
            onChange={handleChange}
            required
          />
          <TextField
            label="Contraseña"
            name="password"
            type="password"
            variant="outlined"
            margin="normal"
            fullWidth
            autoComplete="current-password"
            value={formData.password}
            onChange={handleChange}
            required
          />
          <Button 
            type="submit"
            variant="contained" 
            color="primary" 
            fullWidth 
            sx={{ mb: 2 }}
            disabled={loading}
          >
            {loading ? 'Ingresando...' : 'Ingresar'}
          </Button>
        </Box>
        <Button variant="text" color="primary" fullWidth sx={{ mt: 1 }} onClick={() => navigate('/')}>Volver al inicio</Button>
      </Paper>
    </Box>
  );
} 