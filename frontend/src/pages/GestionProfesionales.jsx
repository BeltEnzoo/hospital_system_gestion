import React, { useState, useEffect } from 'react';
import SidebarSistemas from '../components/SidebarSistemas';
import styles from './GestionProfesionales.module.css';
import { Link } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const GestionProfesionales = () => {
  const [profesionales, setProfesionales] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [displayLimit, setDisplayLimit] = useState(5);
  const [showAllProfessionals, setShowAllProfessionals] = useState(false);
  
  // Estados para el formulario de agregar/editar
  const [showForm, setShowForm] = useState(false);
  const [currentProfessional, setCurrentProfessional] = useState(null); // null para agregar, objeto profesional para editar
  const [formValues, setFormValues] = useState({
    nombre: '',
    especialidad_id: '',
  });

  // Estado para el buscador
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');

        const profesionalesResponse = await fetch(`${API}/profesionales`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const profesionalesData = await profesionalesResponse.json();
        if (profesionalesResponse.ok) {
          setProfesionales(profesionalesData);
        } else {
          setError(profesionalesData.message || 'Error al cargar profesionales');
          setLoading(false);
          return;
        }

        const especialidadesResponse = await fetch(`${API}/especialidades`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const especialidadesData = await especialidadesResponse.json();
        if (especialidadesResponse.ok) {
          setEspecialidades(especialidadesData);
        } else {
          console.error('Error al cargar especialidades:', especialidadesData.message);
        }

      } catch (err) {
        setError('Error al conectar con el servidor');
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getEspecialidadNombre = (especialidadId) => {
    const especialidad = especialidades.find(esp => esp.id === especialidadId);
    return especialidad ? especialidad.nombre : 'Desconocida';
  };

  const handleAgregar = () => {
    setCurrentProfessional(null); // Reset for adding
    setFormValues({ nombre: '', especialidad_id: '' });
    setShowForm(true);
  };
  
  const handleEditar = (profesional) => {
    setCurrentProfessional(profesional); // Set professional for editing
    setFormValues({ nombre: profesional.nombre, especialidad_id: profesional.especialidad_id });
    setShowForm(true);
  };

  const handleEliminar = async (id) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar a este profesional?')) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API}/profesionales/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          // Filter out the deleted professional from the state
          setProfesionales(profesionales.filter(prof => prof.id !== id));
          console.log(`Profesional con ID ${id} eliminado correctamente.`);
        } else {
          const errorData = await response.json();
          setError(errorData.message || 'Error al eliminar profesional');
          console.error('Error eliminando profesional:', errorData);
        }
      } catch (err) {
        setError('Error al conectar con el servidor para eliminar profesional');
        console.error('Error deleting professional:', err);
      }
    }
  };

  const handleVerMas = () => {
    setShowAllProfessionals(true);
  };
  
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormValues({ ...formValues, [name]: value });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); // Indicate loading while submitting
    setError(null); // Clear previous errors

    const method = currentProfessional ? 'PUT' : 'POST';
    const url = currentProfessional ? `${API}/profesionales/${currentProfessional.id}` : `${API}/profesionales`;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(url, {
        method: method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formValues),
      });

      const data = await response.json();

      if (response.ok) {
        if (currentProfessional) {
          // Update existing professional in the list
          setProfesionales(profesionales.map(prof => prof.id === data.profesional.id ? data.profesional : prof));
          console.log('Profesional actualizado correctamente.', data.profesional);
        } else {
          // Add new professional to the list
          setProfesionales([...profesionales, data.profesional]);
          console.log('Profesional agregado correctamente.', data.profesional);
        }
        
        setShowForm(false); // Close the form
        setCurrentProfessional(null); // Reset current professional
        setFormValues({ nombre: '', especialidad_id: '' }); // Clear form values
      } else {
        setError(data.message || `Error al ${currentProfessional ? 'actualizar' : 'agregar'} profesional`);
        console.error(`Error al ${currentProfessional ? 'actualizar' : 'agregar'} profesional:`, data);
      }
    } catch (err) {
      setError('Error al conectar con el servidor para guardar profesional');
      console.error('Error submitting form:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setCurrentProfessional(null);
    setFormValues({ nombre: '', especialidad_id: '' });
  };
  
  // Handler para el cambio en el buscador
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    // Cuando cambia el buscador, volvemos a la vista limitada por defecto
    setShowAllProfessionals(false);
  };

  // Filtrar profesionales basado en el término de búsqueda
  const filteredProfessionals = profesionales.filter(profesional =>
    profesional.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Determinar qué profesionales mostrar basado en el filtro y el límite
  const displayedProfessionals = showAllProfessionals ? filteredProfessionals : filteredProfessionals.slice(0, displayLimit);

  return (
    <div className={styles.pageContainer}>
      <SidebarSistemas />
      <main className={styles.mainContent}>
        <div className={styles.cardContainer}>
          <h2 className={styles.pageTitle}>Gestionar Profesionales</h2>

          <button onClick={handleAgregar} className={styles.addButton}>
            Agregar Profesional
          </button>

          {/* Formulario de Agregar/Editar */}
          {showForm && (
            <div className={styles.formContainer}> {/* Add styles for form container */}
              <h3>{currentProfessional ? 'Editar Profesional' : 'Agregar Profesional'}</h3>
              <form onSubmit={handleFormSubmit}>
                <div className={styles.formGroup}> {/* Add styles for form group */}
                  <label htmlFor="nombre">Nombre:</label>
                  <input
                    type="text"
                    id="nombre"
                    name="nombre"
                    value={formValues.nombre}
                    onChange={handleFormChange}
                    required
                  />
                </div>
                <div className={styles.formGroup}> {/* Add styles for form group */}
                  <label htmlFor="especialidad_id">Especialidad:</label>
                  <select
                    id="especialidad_id"
                    name="especialidad_id"
                    value={formValues.especialidad_id}
                    onChange={handleFormChange}
                    required
                  >
                    <option value="">Seleccionar Especialidad</option>
                    {especialidades.map(especialidad => (
                      <option key={especialidad.id} value={especialidad.id}>
                        {especialidad.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div className={styles.formActions}> {/* Add styles for form actions */}
                  <button type="submit" className={styles.addButton}>
                    {currentProfessional ? 'Guardar Cambios' : 'Agregar'}
                  </button>
                  <button type="button" onClick={handleCancel} className={styles.deleteButton} style={{marginLeft: '10px'}}> {/* Reuse deleteButton style temporarily */}
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          )}

          {!showForm && (
            <>
              {/* Campo de buscador */}
              <div className={styles.searchContainer}> {/* Add styles for search container */}
                <label htmlFor="search">Buscar por Nombre:</label>
                <input
                  type="text"
                  id="search"
                  name="search"
                  value={searchTerm}
                  onChange={handleSearchChange}
                  placeholder="Escribe un nombre..."
                />
              </div>

              {loading && <p className={styles.loadingMessage}>Cargando profesionales...</p>}
              {error && <p className={styles.errorMessage}>{error}</p>}

              {!loading && !error && (filteredProfessionals.length === 0 ? (
                <p className={styles.noProfessionalsMessage}>No hay profesionales registrados.</p>
              ) : (
                <table className={styles.professionalTable}>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                      <th>Especialidad</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedProfessionals.map(profesional => (
                      <tr key={profesional.id}>
                        <td>{profesional.id}</td>
                        <td>{profesional.nombre}</td>
                        <td>{getEspecialidadNombre(profesional.especialidad_id)}</td>
                        <td>
                          <button onClick={() => handleEditar(profesional)} className={`${styles.actionButton} ${styles.editButton}`}>Editar</button>
                          <button onClick={() => handleEliminar(profesional.id)} className={`${styles.actionButton} ${styles.deleteButton}`}>Eliminar</button>
                          <Link to={`/sistemas/gestionar-horarios-cupos/${profesional.id}`} className={`${styles.actionButton} ${styles.viewScheduleButton}`}>
                            Horarios
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ))}

              {!loading && !error && !showAllProfessionals && filteredProfessionals.length > displayLimit && (
                <button onClick={handleVerMas} className={styles.addButton} style={{ marginTop: '20px' }}>
                  Ver más ({filteredProfessionals.length - displayedProfessionals.length} más)
                </button>
              )}

              {!loading && !error && showAllProfessionals && filteredProfessionals.length > displayLimit && (
                <button onClick={() => setShowAllProfessionals(false)} className={styles.addButton} style={{ marginTop: '20px' }}>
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

export default GestionProfesionales; 
