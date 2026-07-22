import React, { useState } from 'react';
import SidebarAdmin from '../components/SidebarAdmin';
import styles from './GestionTurnos.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const GestionPacientes = () => {
  const [busqueda, setBusqueda] = useState('');
  const [paciente, setPaciente] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [editForm, setEditForm] = useState(null);

  const buscarPaciente = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/usuarios/buscar?query=${encodeURIComponent(busqueda)}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data) {
        setPaciente(data);
        setEditForm(data);
        setError('');
      } else {
        setPaciente(null);
        setEditForm(null);
        setError('Paciente no encontrado');
      }
    } catch {
      setError('Error de conexión');
      setPaciente(null);
      setEditForm(null);
    } finally {
      setLoading(false);
    }
  };

  const handleEditChange = e => setEditForm({ ...editForm, [e.target.name]: e.target.value });

  const guardarCambios = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/usuarios/${editForm.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(editForm)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSuccess('Datos actualizados correctamente');
        setPaciente(data.usuario);
      } else {
        setError(data.error || 'Error al actualizar datos');
      }
    } catch {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <SidebarAdmin />
      <main className={styles.main}>
        <div className={styles.card}>
          <h2 className={styles.title}>Gestión de pacientes</h2>
          <form onSubmit={buscarPaciente} className={styles.filtros}>
            <div className={styles.filtroItem}>
              <label className={styles.filtroLabel}>DNI, usuario o email</label>
              <input className={styles.input} value={busqueda} onChange={e => setBusqueda(e.target.value)} required placeholder="Buscar paciente..." />
            </div>
            <button type="submit" className={styles.btnFiltrar} disabled={loading}>Buscar</button>
          </form>
          {error && <p className={styles.error}>{error}</p>}
          {success && <p style={{ color: '#22c55e', textAlign: 'center' }}>{success}</p>}
          {editForm && (
            <form onSubmit={guardarCambios} style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 24 }}>
              <input className={styles.input} name="nombre_completo" placeholder="Nombre completo" value={editForm.nombre_completo || ''} onChange={handleEditChange} required />
              <input className={styles.input} name="dni" placeholder="DNI" value={editForm.dni || ''} onChange={handleEditChange} required />
              <input className={styles.input} name="sexo" placeholder="Sexo" value={editForm.sexo || ''} onChange={handleEditChange} required />
              <input className={styles.input} name="fecha_nacimiento" type="date" placeholder="Fecha de nacimiento" value={editForm.fecha_nacimiento ? editForm.fecha_nacimiento.slice(0,10) : ''} onChange={handleEditChange} required />
              <input className={styles.input} name="direccion" placeholder="Dirección" value={editForm.direccion || ''} onChange={handleEditChange} required />
              <input className={styles.input} name="obra_social" placeholder="Obra social" value={editForm.obra_social || ''} onChange={handleEditChange} />
              <input className={styles.input} name="telefono" placeholder="Teléfono" value={editForm.telefono || ''} onChange={handleEditChange} />
              <input className={styles.input} name="email" placeholder="Email" value={editForm.email || ''} onChange={handleEditChange} required />
              <input className={styles.input} name="usuario" placeholder="Usuario" value={editForm.usuario || ''} onChange={handleEditChange} required />
              <button type="submit" className={styles.btnFiltrar} disabled={loading}>Guardar cambios</button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
};

export default GestionPacientes; 
