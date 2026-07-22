import React, { useEffect, useState } from 'react';
import SidebarSistemas from '../components/SidebarSistemas';
import styles from './DashboardGuardia.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const MedicosGuardia = () => {
  const [medicos, setMedicos] = useState([]);
  const [nombre, setNombre] = useState('');
  const [especialidad, setEspecialidad] = useState('');
  const [matricula, setMatricula] = useState('');
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchMedicos = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/ingresos-guardia/medicos-guardia`);
      const data = await res.json();
      setMedicos(data);
    } catch (err) {
      setMedicos([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicos();
  }, []);

  const resetForm = () => {
    setNombre('');
    setEspecialidad('');
    setMatricula('');
    setEditId(null);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!nombre.trim() || !especialidad.trim()) {
      setError('Nombre y especialidad son obligatorios.');
      return;
    }
    try {
      const body = { nombre, especialidad, matricula };
      let res, data;
      if (editId) {
        res = await fetch(`${API}/ingresos-guardia/medicos-guardia/${editId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
        data = await res.json();
      } else {
        res = await fetch(`${API}/ingresos-guardia/medicos-guardia`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
        data = await res.json();
      }
      if (!res.ok) throw new Error(data.message || 'Error al guardar');
      fetchMedicos();
      resetForm();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (medico) => {
    setEditId(medico.id);
    setNombre(medico.nombre);
    setEspecialidad(medico.especialidad);
    setMatricula(medico.matricula || '');
    setError('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar este médico?')) return;
    try {
      const res = await fetch(`${API}/ingresos-guardia/medicos-guardia/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error al eliminar');
      fetchMedicos();
      if (editId === id) resetForm();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className={styles.pageContainer}>
      <SidebarSistemas />
      <main className={styles.mainContent}>
        <div className={styles.cardContainer}>
          <h2 className={styles.pageTitle}>Gestión de Médicos de Guardia</h2>
          <form className={styles.formContainer} onSubmit={handleSubmit} style={{marginBottom: 24}}>
            <input
              type="text"
              placeholder="Nombre completo"
              value={nombre}
              onChange={e => setNombre(e.target.value)}
              required
              style={{minWidth: 200}}
            />
            <input
              type="text"
              placeholder="Especialidad"
              value={especialidad}
              onChange={e => setEspecialidad(e.target.value)}
              required
              style={{minWidth: 180}}
            />
            <input
              type="text"
              placeholder="Matrícula (opcional)"
              value={matricula}
              onChange={e => setMatricula(e.target.value)}
              style={{minWidth: 120}}
            />
            <button className={styles.addButton} type="submit" disabled={loading}>
              {editId ? 'Guardar cambios' : 'Agregar médico'}
            </button>
            {editId && (
              <button type="button" className={styles.addButton} style={{background:'#888'}} onClick={resetForm}>
                Cancelar
              </button>
            )}
          </form>
          {error && <div className={styles.errorMessage}>{error}</div>}
          <table className={styles.ingresosTable}>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Especialidad</th>
                <th>Matrícula</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} style={{textAlign:'center'}}>Cargando...</td></tr>
              ) : medicos.length === 0 ? (
                <tr><td colSpan={4} style={{textAlign:'center'}}>No hay médicos de guardia cargados.</td></tr>
              ) : (
                medicos.map(medico => (
                  <tr key={medico.id}>
                    <td>{medico.nombre}</td>
                    <td>{medico.especialidad}</td>
                    <td>{medico.matricula && medico.matricula.trim() !== '' ? medico.matricula : '-'}</td>
                    <td>
                      <button className={styles.addButton} style={{padding:'4px 12px',marginRight:8}} onClick={() => handleEdit(medico)}>Editar</button>
                      <button className={styles.addButton} style={{padding:'4px 12px',background:'#d32f2f'}} onClick={() => handleDelete(medico.id)}>Eliminar</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};

export default MedicosGuardia; 
