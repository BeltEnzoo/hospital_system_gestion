import React, { useEffect, useState } from 'react';
import SidebarSistemas from '../components/SidebarSistemas';
import styles from './GestionPersonal.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const ROLES = [
  'administrativo',
  'sistemas',
  'medico/a',
  'estadistica',
  'admguardia',
  'internacion',
  'quirofano',
  'facturacion',
  'imagenes',
  'oncologia',
  'vacunacion',
  'caps',
  'farmacia',
  'mantenimiento',
  'hemoterapia',
  'laboratorio',
  'enfermeria_guardia',
  'medico_guardia', // <-- nuevo rol para médicos de guardia
  'medico_terapia', // <-- nuevo rol para médicos de terapia intensiva
  'enfermeria_uti', // <-- nuevo rol para enfermería de terapia intensiva
  'maternidad', // <-- nuevo rol para maternidad/nursery
];

const GestionPersonal = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({
    nombre_completo: '',
    usuario: '',
    email: '',
    contrasena: '',
    rol: '',
    estado: 'activo',
  });

  useEffect(() => {
    fetchUsuarios();
  }, []);

  const fetchUsuarios = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API}/usuarios-internos`);
      const data = await res.json();
      setUsuarios(data);
    } catch (err) {
      setError('Error al cargar usuarios internos');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setSuccess('');
    // Validaciones básicas
    if (!form.nombre_completo || !form.usuario || !form.email || !form.contrasena || !form.rol || !form.estado) {
      setError('Todos los campos son obligatorios');
      return;
    }
    if (!form.email.includes('@')) {
      setError('El email no es válido');
      return;
    }
    try {
      const res = await fetch(`${API}/usuarios-internos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setUsuarios([...usuarios, data.usuario]);
        setForm({ nombre_completo: '', usuario: '', email: '', contrasena: '', rol: '', estado: 'activo' });
        setSuccess('Usuario creado correctamente');
      } else {
        setError(data.message || 'Error al crear usuario');
      }
    } catch (err) {
      setError('Error al conectar con el servidor');
    }
  };

  return (
    <div className={styles.pageContainer}>
      <SidebarSistemas />
      <main className={styles.mainContent}>
        <div className={styles.cardContainer}>
          <h2 className={styles.pageTitle}>Añadir Personal</h2>

          {/* Formulario para añadir personal */}
          <form className={styles.formContainer} onSubmit={handleSubmit}>
            <div className={styles.formGroup}>
              <label>Nombre completo:</label>
              <input type="text" name="nombre_completo" value={form.nombre_completo} onChange={handleChange} />
            </div>
            <div className={styles.formGroup}>
              <label>Usuario:</label>
              <input type="text" name="usuario" value={form.usuario} onChange={handleChange} />
            </div>
            <div className={styles.formGroup}>
              <label>Email:</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} />
            </div>
            <div className={styles.formGroup}>
              <label>Contraseña:</label>
              <input type="password" name="contrasena" value={form.contrasena} onChange={handleChange} />
            </div>
            <div className={styles.formGroup}>
              <label>Rol:</label>
              <select name="rol" value={form.rol} onChange={handleChange}>
                <option value="">Seleccionar rol</option>
                {ROLES.map(r => (
                  <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>
                ))}
              </select>
            </div>
            <div className={styles.formGroup}>
              <label>Estado:</label>
              <select name="estado" value={form.estado} onChange={handleChange}>
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
              </select>
            </div>
            <div className={styles.formActions}>
              <button type="submit" className={styles.addButton}>Agregar</button>
            </div>
          </form>

          {/* Mensajes */}
          {error && <p className={styles.errorMessage}>{error}</p>}
          {success && <p className={styles.successMessage}>{success}</p>}

          {/* Tabla de usuarios internos */}
          {loading ? (
            <p className={styles.loadingMessage}>Cargando usuarios internos...</p>
          ) : (
            <table className={styles.userTable}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre completo</th>
                  <th>Usuario</th>
                  <th>Email</th>
                  <th>Rol</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map(u => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.nombre_completo}</td>
                    <td>{u.usuario}</td>
                    <td>{u.email}</td>
                    <td>{u.rol}</td>
                    <td>{u.estado}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
};

export default GestionPersonal; 
