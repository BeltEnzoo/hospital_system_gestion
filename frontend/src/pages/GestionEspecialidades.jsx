import React, { useEffect, useState } from 'react';
import SidebarSistemas from '../components/SidebarSistemas';
import styles from './GestionEspecialidades.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const DISPLAY_LIMIT = 5;

const GestionEspecialidades = () => {
  const [especialidades, setEspecialidades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formNombre, setFormNombre] = useState('');
  const [editId, setEditId] = useState(null);
  const [editNombre, setEditNombre] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAll, setShowAll] = useState(false);

  // Cargar especialidades al montar
  useEffect(() => {
    fetchEspecialidades();
  }, []);

  const fetchEspecialidades = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API}/especialidades`);
      const data = await res.json();
      setEspecialidades(data);
    } catch (err) {
      setError('Error al cargar especialidades');
    } finally {
      setLoading(false);
    }
  };

  // Agregar especialidad
  const handleAgregar = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess('');
    if (!formNombre.trim()) {
      setError('El nombre es requerido');
      return;
    }
    try {
      const res = await fetch(`${API}/especialidades`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre: formNombre })
      });
      const data = await res.json();
      if (res.ok) {
        setEspecialidades([...especialidades, data]);
        setFormNombre('');
        setSuccess('Especialidad agregada correctamente');
      } else {
        setError(data.message || 'Error al agregar especialidad');
      }
    } catch (err) {
      setError('Error al conectar con el servidor');
    }
  };

  // Editar especialidad
  const handleEditar = (esp) => {
    setEditId(esp.id);
    setEditNombre(esp.nombre);
    setSuccess('');
    setError(null);
  };

  const handleGuardarEdicion = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess('');
    if (!editNombre.trim()) {
      setError('El nombre es requerido');
      return;
    }
    try {
      const res = await fetch(`${API}/especialidades/${editId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre: editNombre })
      });
      const data = await res.json();
      if (res.ok) {
        setEspecialidades(especialidades.map(e => e.id === editId ? data : e));
        setEditId(null);
        setEditNombre('');
        setSuccess('Especialidad editada correctamente');
      } else {
        setError(data.message || 'Error al editar especialidad');
      }
    } catch (err) {
      setError('Error al conectar con el servidor');
    }
  };

  // Eliminar especialidad
  const handleEliminar = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar esta especialidad?')) return;
    setError(null);
    setSuccess('');
    try {
      const res = await fetch(`${API}/especialidades/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok && data.success) {
        setEspecialidades(especialidades.filter(e => e.id !== id));
        setSuccess('Especialidad eliminada correctamente');
      } else {
        setError(data.message || 'Error al eliminar especialidad');
      }
    } catch (err) {
      setError('Error al conectar con el servidor');
    }
  };

  // Filtrar especialidades por búsqueda
  const filteredEspecialidades = especialidades.filter(e =>
    e.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Especialidades a mostrar (limitadas o todas)
  const displayedEspecialidades = showAll ? filteredEspecialidades : filteredEspecialidades.slice(0, DISPLAY_LIMIT);

  return (
    <div className={styles.pageContainer}>
      <SidebarSistemas />
      <main className={styles.mainContent}>
        <div className={styles.cardContainer}>
          <h2 className={styles.pageTitle}>Gestionar Especialidades</h2>

          {/* Buscador */}
          <div className={styles.searchContainer}>
            <label htmlFor="search">Buscar especialidad:</label>
            <input
              type="text"
              id="search"
              value={searchTerm}
              onChange={e => { setSearchTerm(e.target.value); setShowAll(false); }}
              placeholder="Escribe para buscar..."
            />
          </div>

          {/* Formulario para agregar */}
          <form className={styles.formContainer} onSubmit={handleAgregar}>
            <div className={styles.formGroup}>
              <label>Nombre de la especialidad:</label>
              <input
                type="text"
                value={formNombre}
                onChange={e => setFormNombre(e.target.value)}
                placeholder="Ej: Cardiología"
              />
            </div>
            <div className={styles.formActions}>
              <button type="submit" className={styles.addButton}>Agregar</button>
            </div>
          </form>

          {/* Mensajes */}
          {error && <p className={styles.errorMessage}>{error}</p>}
          {success && <p className={styles.successMessage}>{success}</p>}

          {/* Tabla de especialidades */}
          {loading ? (
            <p className={styles.loadingMessage}>Cargando especialidades...</p>
          ) : (
            <>
            <table className={styles.specialtyTable}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {displayedEspecialidades.map(esp => (
                  <tr key={esp.id}>
                    <td>{esp.id}</td>
                    <td>
                      {editId === esp.id ? (
                        <form onSubmit={handleGuardarEdicion} className={styles.inlineEditForm}>
                          <input
                            type="text"
                            value={editNombre}
                            onChange={e => setEditNombre(e.target.value)}
                            className={styles.inlineEditInput}
                          />
                          <button type="submit" className={styles.saveButton}>Guardar</button>
                          <button type="button" onClick={() => setEditId(null)} className={styles.cancelButton}>Cancelar</button>
                        </form>
                      ) : (
                        esp.nombre
                      )}
                    </td>
                    <td>
                      <button onClick={() => handleEditar(esp)} className={styles.editButton}>Editar</button>
                      <button onClick={() => handleEliminar(esp.id)} className={styles.deleteButton}>Eliminar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {/* Botón Ver más / Ver menos */}
            {filteredEspecialidades.length > DISPLAY_LIMIT && !showAll && (
              <button className={styles.addButton} style={{marginTop: '10px'}} onClick={() => setShowAll(true)}>
                Ver más ({filteredEspecialidades.length - DISPLAY_LIMIT} más)
              </button>
            )}
            {showAll && filteredEspecialidades.length > DISPLAY_LIMIT && (
              <button className={styles.addButton} style={{marginTop: '10px'}} onClick={() => setShowAll(false)}>
                Ver menos
              </button>
            )}
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default GestionEspecialidades; 
