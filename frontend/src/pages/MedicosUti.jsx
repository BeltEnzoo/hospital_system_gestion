import React, { useEffect, useState } from 'react';
import SidebarSistemas from '../components/SidebarSistemas';
import styles from './DashboardGuardia.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const MedicosUti = () => {
  const [medicos, setMedicos] = useState([]);
  const [nombre, setNombre] = useState('');
  const [especialidad, setEspecialidad] = useState('');
  const [matricula, setMatricula] = useState('');
  const [fechaGuardia, setFechaGuardia] = useState('');
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchMedicos = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/medicos-uti`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (data.success) {
        setMedicos(data.medicos);
      } else {
        setMedicos([]);
      }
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
    setFechaGuardia('');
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
      const token = localStorage.getItem('token');
      const body = { 
        nombre, 
        especialidad, 
        matricula: matricula || null,
        fecha_guardia: fechaGuardia || null
      };
      let res, data;
      if (editId) {
        res = await fetch(`${API}/medicos-uti/${editId}`, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(body)
        });
        data = await res.json();
      } else {
        res = await fetch(`${API}/medicos-uti`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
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
    setFechaGuardia(medico.fecha_guardia || '');
    setError('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar este médico de UTI?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/medicos-uti/${id}`, { 
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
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
          <h2 className={styles.pageTitle}>Gestión de Médicos de UTI</h2>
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
            <input
              type="date"
              placeholder="Fecha de guardia"
              value={fechaGuardia}
              onChange={e => setFechaGuardia(e.target.value)}
              style={{minWidth: 150}}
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
                <th>Fecha Guardia</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} style={{textAlign:'center'}}>Cargando...</td></tr>
              ) : medicos.length === 0 ? (
                <tr><td colSpan={5} style={{textAlign:'center'}}>No hay médicos de UTI cargados.</td></tr>
              ) : (
                medicos.map(medico => (
                  <tr key={medico.id}>
                    <td>{medico.nombre}</td>
                    <td>{medico.especialidad}</td>
                    <td>{medico.matricula && medico.matricula.trim() !== '' ? medico.matricula : '-'}</td>
                    <td>{medico.fecha_guardia ? new Date(medico.fecha_guardia).toLocaleDateString() : '-'}</td>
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

export default MedicosUti;


