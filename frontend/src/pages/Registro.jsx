import React, { useState } from 'react';
import axios from 'axios';
import { Box, Button, TextField, Typography, Paper, MenuItem, Alert } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import styles from './Registro.module.css';

const sexos = [
  { value: 'Masculino', label: 'Masculino' },
  { value: 'Femenino', label: 'Femenino' },
  { value: 'Otro', label: 'Otro' },
];

export default function Registro() {
  const [form, setForm] = useState({
    nombre_completo: '',
    dni: '',
    sexo: '',
    fecha_nacimiento: '',
    direccion: '',
    obra_social: '',
    telefono: '',
    email: '',
    usuario: '',
    contrasena: '',
  });
  const [mensaje, setMensaje] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje(null);
    setError(null);
    setLoading(true);
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/usuarios/registrar`, form);
      setMensaje(res.data.mensaje);
      setForm({
        nombre_completo: '', dni: '', sexo: '', fecha_nacimiento: '', direccion: '', obra_social: '', telefono: '', email: '', usuario: '', contrasena: ''
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Error al registrar usuario');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className={styles.background}>
      <Paper elevation={6} className={styles.paper}>
        <Typography variant="h5" fontWeight={700} color="primary" gutterBottom>
          Registro de Usuario
        </Typography>
        <form onSubmit={handleSubmit} className={styles.formulario}>
          <TextField label="Nombre completo" name="nombre_completo" value={form.nombre_completo} onChange={handleChange} fullWidth margin="normal" required />
          <TextField label="DNI" name="dni" value={form.dni} onChange={handleChange} fullWidth margin="normal" required />
          <TextField select label="Sexo" name="sexo" value={form.sexo} onChange={handleChange} fullWidth margin="normal">
            {sexos.map((option) => (
              <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>
            ))}
          </TextField>
          <TextField label="Fecha de nacimiento" name="fecha_nacimiento" type="date" value={form.fecha_nacimiento} onChange={handleChange} fullWidth margin="normal" InputLabelProps={{ shrink: true }} />
          <TextField label="Dirección" name="direccion" value={form.direccion} onChange={handleChange} fullWidth margin="normal" />
          <TextField label="Obra social" name="obra_social" value={form.obra_social} onChange={handleChange} fullWidth margin="normal" />
          <TextField label="Teléfono" name="telefono" value={form.telefono} onChange={handleChange} fullWidth margin="normal" />
          <TextField label="Email" name="email" value={form.email} onChange={handleChange} fullWidth margin="normal" required type="email" />
          <TextField label="Usuario" name="usuario" value={form.usuario} onChange={handleChange} fullWidth margin="normal" required />
          <TextField label="Contraseña" name="contrasena" value={form.contrasena} onChange={handleChange} fullWidth margin="normal" required type="password" />
          {mensaje && <Alert severity="success" sx={{ mt: 2 }}>
            {mensaje}<br />
            Tu cuenta está pendiente de aprobación. Por favor, acércate a la administración del hospital para validar tus datos y activar tu cuenta.
          </Alert>}
          {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
          <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 2 }} disabled={loading}>
            {loading ? 'Registrando...' : 'Registrarse'}
          </Button>
        </form>
        <Button variant="text" color="primary" fullWidth sx={{ mt: 1 }} onClick={() => navigate('/')}>Volver al login</Button>
      </Paper>
    </Box>
  );
} 
