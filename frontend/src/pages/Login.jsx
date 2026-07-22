import React, { useState } from 'react';
import { Box, Button, TextField, Typography, Paper, Link, Alert } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import styles from './Login.module.css';

export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    usuario: '',
    password: ''
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/usuarios/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token);
        navigate('/dashboard');
      } else {
        setError(data.message || 'Error al iniciar sesión');
      }
    } catch (error) {
      setError('Error al conectar con el servidor');
    }
  };

  const handleRecuperar = (e) => {
    e.preventDefault();
    alert('Por favor, acérquese a la administración del hospital para recuperar su usuario o restablecer su contraseña.');
  };

  return (
    <Box className={styles.background}>
      <Paper elevation={6} className={styles.paper}>
        <img src="/img/logo.png" alt="Logo Hospital Eva Perón" className={styles.logo} />
        <Typography variant="h5" fontWeight={700} color="primary" gutterBottom>
          Hospital Eva Perón
        </Typography>
        <Typography variant="subtitle1" gutterBottom>
          PORTAL DE SALUD Y AUTOGESTIÓN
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
          <Link href="#" variant="body2" sx={{ display: 'block', mt: 1, mb: 2 }} onClick={handleRecuperar}>
            ¿Olvidó su usuario o contraseña?
          </Link>
          <Button 
            type="submit"
            variant="contained" 
            color="primary" 
            fullWidth 
            sx={{ mb: 2 }}
          >
            Ingresar
          </Button>
          <Button 
            variant="outlined" 
            color="primary" 
            fullWidth 
            onClick={() => navigate('/registrar')}
          >
            Crear usuario
          </Button>
        </Box>
      </Paper>
    </Box>
  );
} 
