import React from 'react';
import { useParams } from 'react-router-dom';
import SidebarSistemas from '../components/SidebarSistemas';
import styles from './GestionarHorariosCupos.module.css'; // Vamos a crear este archivo de estilos

// Importar useEffect y useState
import { useEffect, useState } from 'react';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const GestionarHorariosCupos = () => {
  const { profesionalId } = useParams(); // Lee el ID del profesional de la URL
  
  // Estados para los datos, carga y errores
  const [profesional, setProfesional] = useState(null); // Para almacenar los datos del profesional
  const [horarios, setHorarios] = useState([]); // Para almacenar los horarios y cupos
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Estados para el formulario de agregar horario
  const [showAddForm, setShowAddForm] = useState(false);
  const [newHorarioValues, setNewHorarioValues] = useState({
    dia_semana: '',
    hora: '',
    cupo_maximo: '',
  });
  
  // Estados para el formulario de editar horario
  const [showEditForm, setShowEditForm] = useState(false);
  const [currentHorario, setCurrentHorario] = useState(null); // null para no editar, objeto horario para editar
  const [editHorarioValues, setEditHorarioValues] = useState({
    dia_semana: '',
    hora: '',
    cupo_maximo: '',
  });

  // Estado para los días de la semana disponibles (opcional si ya los tienes en otro lado o los traes del backend)
  // Por ahora, usamos un array fijo, pero idealmente vendría del backend
  const diasSemana = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('token');

        // 1. Obtener datos del profesional
        const profesionalResponse = await fetch(`${API}/profesionales/${profesionalId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const profesionalData = await profesionalResponse.json();
        if (profesionalResponse.ok) {
          setProfesional(profesionalData.profesional); // Asumiendo que el backend devuelve { profesional: {...} }
        } else {
          setError(profesionalData.message || 'Error al cargar datos del profesional');
          setLoading(false);
          return; // Detener si falla la carga del profesional
        }

        // 2. Obtener horarios y cupos del profesional (Asumiendo un endpoint GET /api/horarios/:profesionalId)
        const horariosResponse = await fetch(`${API}/horarios/${profesionalId}`, {
           headers: { 'Authorization': `Bearer ${token}` }
        });
        const horariosData = await horariosResponse.json();
        if (horariosResponse.ok) {
          setHorarios(horariosData); // Asumiendo que devuelve directamente el array de horarios
        } else {
           // No establecemos error fatal aquí si los horarios están vacíos o hay un error menor
           console.error('Error al cargar horarios:', horariosData.message);
           setHorarios([]); // Asegurarnos de que sea un array vacío en caso de error
        }

      } catch (err) {
        setError('Error al conectar con el servidor');
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };

    if (profesionalId) { // Asegurarse de tener un profesionalId antes de buscar
       fetchData();
    }

  }, [profesionalId]); // Dependencia en profesionalId para recargar si cambia

  // Handlers para el formulario de agregar horario
  const handleAddFormChange = (e) => {
    const { name, value } = e.target;
    setNewHorarioValues({ ...newHorarioValues, [name]: value });
  };

  const handleAddFormSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); // Indicar carga
    setError(null); // Limpiar errores previos

    // Incluir el profesional_id del profesional actual
    const horarioData = { ...newHorarioValues, profesional_id: parseInt(profesionalId, 10) };

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/horarios`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(horarioData),
      });

      const data = await response.json();

      if (response.ok) {
        // Si se agrega correctamente, actualizar la lista de horarios
        setHorarios([...horarios, data.horario]); // Asumiendo que el backend devuelve { horario: {...} }
        console.log('Horario agregado correctamente:', data.horario);
        
        setShowAddForm(false); // Cerrar el formulario
        setNewHorarioValues({ dia_semana: '', hora: '', cupo_maximo: '' }); // Limpiar formulario
      } else {
        setError(data.message || 'Error al agregar horario');
        console.error('Error al agregar horario:', data);
      }
    } catch (err) {
      setError('Error al conectar con el servidor para agregar horario');
      console.error('Error submitting new schedule:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelAdd = () => {
    setShowAddForm(false);
    setNewHorarioValues({ dia_semana: '', hora: '', cupo_maximo: '' }); // Clear form
  };

  // Handlers para la edición
  const handleEditClick = (horario) => {
    setCurrentHorario(horario);
    setEditHorarioValues({
      dia_semana: horario.dia_semana,
      hora: horario.hora_inicio, // Usamos hora_inicio porque así la llamamos en el frontend
      cupo_maximo: horario.cupo,
    });
    setShowEditForm(true);
    setShowAddForm(false); // Asegurarse de que el formulario de agregar esté oculto
  };

  const handleEditFormChange = (e) => {
    const { name, value } = e.target;
    setEditHorarioValues({ ...editHorarioValues, [name]: value });
  };

  const handleEditFormSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); // Indicar carga
    setError(null); // Limpiar errores previos

    // Incluir el ID del horario a editar
    const horarioData = { ...editHorarioValues };

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/horarios/${currentHorario.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(horarioData),
      });

      const data = await response.json();

      if (response.ok) {
        // Actualizar el horario en la lista
        setHorarios(horarios.map(h => h.id === data.horario.id ? data.horario : h));
        console.log('Horario actualizado correctamente:', data.horario);
        
        setShowEditForm(false); // Cerrar el formulario
        setCurrentHorario(null); // Reset current horario
        setEditHorarioValues({ dia_semana: '', hora: '', cupo_maximo: '' }); // Clear form
      } else {
        setError(data.message || 'Error al actualizar horario');
        console.error('Error al actualizar horario:', data);
      }
    } catch (err) {
      setError('Error al conectar con el servidor para actualizar horario');
      console.error('Error submitting edit schedule:', err);
    } finally {
      setLoading(false);
    }
  };

   const handleCancelEdit = () => {
    setShowEditForm(false);
    setCurrentHorario(null);
    setEditHorarioValues({
      dia_semana: '',
      hora: '',
      cupo_maximo: ''
    });
  };

  const handleDeleteHorario = async (horarioId) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este horario?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/horarios/${horarioId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Error al eliminar el horario');
      }

      // Actualizar la lista de horarios después de eliminar
      setHorarios(horarios.filter(h => h.id !== horarioId));
      alert('Horario eliminado correctamente');
    } catch (error) {
      console.error('Error:', error);
      alert('Error al eliminar el horario');
    }
  };

  return (
    <div className={styles.pageContainer}>
      <SidebarSistemas />
      <main className={styles.mainContent}>
        <div className={styles.cardContainer}>
          <h2 className={styles.pageTitle}>Gestionar Horarios y Cupos</h2>
          
          {loading && <p className={styles.loadingMessage}>Cargando datos del profesional y horarios...</p>}
          {error && <p className={styles.errorMessage}>{error}</p>}

          {!loading && !error && (profesional ? (
            <>
              <p>Gestión para Profesional: {profesional.nombre}</p>

              <h3>Horarios y Cupos Asignados</h3>
              {horarios.length === 0 ? (
                <p>No hay horarios ni cupos asignados para este profesional.</p>
              ) : (
                <div className={styles.schedulesTableContainer}>
                  <table className={styles.schedulesTable}>
                    <thead>
                      <tr>
                        <th>Día</th>
                        <th>Hora</th>
                        <th>Cupo Máximo</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {horarios.map(horario => (
                        <tr key={horario.id}>
                          <td>{horario.dia_semana}</td>
                          <td>{horario.hora_inicio}</td>
                          <td>{horario.cupo}</td>
                          <td>
                            <div className={styles.actionButtonsContainer}>
                              <button 
                                className={styles.editButton}
                                onClick={() => handleEditClick(horario)}
                              >
                                Editar
                              </button>
                              <button 
                                className={styles.deleteButton}
                                onClick={() => handleDeleteHorario(horario.id)}
                              >
                                Eliminar
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              
              {/* Botón o formulario para agregar nuevo horario */}
               {!showAddForm && !showEditForm && (
                 <button onClick={() => setShowAddForm(true)} className={styles.addButton} style={{ marginTop: '20px'}}>Agregar Horario</button>
               )}

              {/* Formulario de Agregar Horario */}
               {showAddForm && (
                 <div className={styles.formContainer} style={{marginTop: '20px'}}> {/* Reutilizamos formContainer y añadimos margen superior */}
                   <h3>Agregar Nuevo Horario</h3>
                   <form onSubmit={handleAddFormSubmit}>
                     <div className={styles.formGroup}> {/* Reutilizamos formGroup */}
                       <label htmlFor="dia_semana">Día de la Semana:</label>
                       <select
                         id="dia_semana"
                         name="dia_semana"
                         value={newHorarioValues.dia_semana}
                         onChange={handleAddFormChange}
                         required
                       >
                         <option value="">Seleccionar Día</option>
                         {diasSemana.map(dia => (
                           <option key={dia} value={dia}>{dia}</option>
                         ))}
                       </select>
                     </div>
                      <div className={styles.formGroup}> {/* Reutilizamos formGroup */}
                       <label htmlFor="hora">Hora de Inicio:</label>
                       <input
                         type="time"
                         id="hora"
                         name="hora"
                         value={newHorarioValues.hora}
                         onChange={handleAddFormChange}
                         required
                       />
                     </div>
                      <div className={styles.formGroup}> {/* Reutilizamos formGroup */}
                       <label htmlFor="cupo_maximo">Cupo Máximo:</label>
                       <input
                         type="number"
                         id="cupo_maximo"
                         name="cupo_maximo"
                         value={newHorarioValues.cupo_maximo}
                         onChange={handleAddFormChange}
                         required
                         min="1"
                       />
                     </div>
                     <div className={styles.formActions}> {/* Reutilizamos formActions */}
                       <button type="submit" className={styles.addButton}>Agregar</button>
                       <button type="button" onClick={handleCancelAdd} className={styles.deleteButton} style={{marginLeft: '10px'}}>Cancelar</button>
                     </div>
                   </form>
                 </div>
               )}

              {/* Formulario de Editar Horario */}
               {showEditForm && (
                 <div className={styles.formContainer} style={{marginTop: '20px'}}> {/* Reutilizamos formContainer y añadimos margen superior */}
                   <h3>Editar Horario</h3>
                   <form onSubmit={handleEditFormSubmit}>
                     <div className={styles.formGroup}> {/* Reutilizamos formGroup */}
                       <label htmlFor="edit_dia_semana">Día de la Semana:</label>
                       <select
                         id="edit_dia_semana"
                         name="dia_semana"
                         value={editHorarioValues.dia_semana}
                         onChange={handleEditFormChange}
                         required
                       >
                         <option value="">Seleccionar Día</option>
                         {diasSemana.map(dia => (
                           <option key={dia} value={dia}>{dia}</option>
                         ))}
                       </select>
                     </div>
                      <div className={styles.formGroup}> {/* Reutilizamos formGroup */}
                       <label htmlFor="edit_hora">Hora de Inicio:</label>
                       <input
                         type="time"
                         id="edit_hora"
                         name="hora"
                         value={editHorarioValues.hora}
                         onChange={handleEditFormChange}
                         required
                       />
                     </div>
                      <div className={styles.formGroup}> {/* Reutilizamos formGroup */}
                       <label htmlFor="edit_cupo_maximo">Cupo Máximo:</label>
                       <input
                         type="number"
                         id="edit_cupo_maximo"
                         name="cupo_maximo"
                         value={editHorarioValues.cupo_maximo}
                         onChange={handleEditFormChange}
                         required
                         min="1"
                       />
                     </div>
                     <div className={styles.formActions}> {/* Reutilizamos formActions */}
                       <button type="submit" className={styles.addButton}>Guardar Cambios</button>
                       <button type="button" onClick={handleCancelEdit} className={styles.deleteButton} style={{marginLeft: '10px'}}>Cancelar</button>
                     </div>
                   </form>
                 </div>
               )}

            </>
          ) : (
            !loading && !error && <p>Profesional no encontrado.</p>
          ))}


        </div>
      </main>
    </div>
  );
};

export default GestionarHorariosCupos; 
