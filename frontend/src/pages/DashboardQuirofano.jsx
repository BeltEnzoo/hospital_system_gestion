import React, { useState, useEffect } from 'react';
import SidebarQuirofano from '../components/SidebarQuirofano';
import styles from '../styles/appLayout.module.css';
import Select from 'react-select';
import Modal from '../components/Modal';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DescriptionIcon from '@mui/icons-material/Description';
import Tooltip from '@mui/material/Tooltip';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const DashboardQuirofano = () => {
  const [fecha, setFecha] = useState(() => new Date().toISOString().slice(0, 10));
  const [quirofano, setQuirofano] = useState('');
  const [estado, setEstado] = useState('');
  const [cirugias, setCirugias] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [cirugiaSeleccionada, setCirugiaSeleccionada] = useState(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState(null);
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');
  const [informeModalOpen, setInformeModalOpen] = useState(false);
  const [cirugiaInforme, setCirugiaInforme] = useState(null);
  const [informeText, setInformeText] = useState('');
  const [informeLoading, setInformeLoading] = useState(false);
  const [informeError, setInformeError] = useState('');
  const [informeSuccess, setInformeSuccess] = useState('');

  // Estado del formulario
  const [form, setForm] = useState({
    paciente_id: '',
    fecha_programada: '',
    hora_programada: '',
    quirofano: '',
    especialidad: '',
    procedimiento: '',
    equipo: '',
    diagnostico_preop: '',
    observaciones: ''
  });

  // Estados para selects
  const [pacientes, setPacientes] = useState([]);
  const [profesionales, setProfesionales] = useState([]);
  const [selectedPaciente, setSelectedPaciente] = useState(null);
  const [selectedCirujano, setSelectedCirujano] = useState(null);
  const [selectedAnestesista, setSelectedAnestesista] = useState(null);

  useEffect(() => {
    if (showForm) return; // No recargar agenda si está en el form
    const fetchCirugias = async () => {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams();
        if (fecha) params.append('fecha', fecha);
        if (quirofano) params.append('quirofano', quirofano);
        if (estado) params.append('estado', estado);
        const token = localStorage.getItem('token');
        const res = await fetch(`${API}/cirugias?${params.toString()}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Error al cargar cirugías');
        const data = await res.json();
        setCirugias(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchCirugias();
  }, [fecha, quirofano, estado, showForm]);

  useEffect(() => {
    if (!showForm) return;
    // Cargar pacientes y profesionales sólo al abrir el form
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        // Pacientes
        const resPacientes = await fetch(`${API}/usuarios?rol=paciente`, { headers: { 'Authorization': `Bearer ${token}` } });
        const dataPacientes = await resPacientes.json();
        if (resPacientes.ok) {
          setPacientes(dataPacientes.map(p => ({ value: p.id, label: `${p.nombre_completo} (DNI: ${p.dni})` })));
        }
        // Profesionales
        const resProfes = await fetch(`${API}/profesionales`, { headers: { 'Authorization': `Bearer ${token}` } });
        const dataProfes = await resProfes.json();
        if (resProfes.ok) {
          setProfesionales(dataProfes.map(p => ({ value: p.id, label: p.nombre })));
        }
      } catch (err) {
        setError('Error al cargar pacientes/profesionales');
      }
    };
    fetchData();
  }, [showForm]);

  // Calcular estadísticas
  const stats = {
    total: cirugias.length,
    pendientes: cirugias.filter(c => c.estado === 'pendiente').length,
    enCurso: cirugias.filter(c => c.estado === 'en_curso').length,
    finalizadas: cirugias.filter(c => c.estado === 'finalizada').length,
    canceladas: cirugias.filter(c => c.estado === 'cancelada').length,
    q1: cirugias.filter(c => c.quirofano === 'Q1').length,
    q2: cirugias.filter(c => c.quirofano === 'Q2').length
  };

  const handleFormChange = e => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleNuevaCirugia = () => {
    setShowForm(true);
    setForm({
      paciente_id: '',
      fecha_programada: fecha,
      hora_programada: '',
      quirofano: '',
      especialidad: '',
      procedimiento: '',
      equipo: '',
      diagnostico_preop: '',
      observaciones: ''
    });
  };

  const handleCancelar = () => {
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    if (!selectedPaciente) {
      setError('Debe seleccionar un paciente');
      setLoading(false);
      return;
    }
    if (!selectedCirujano) {
      setError('Debe seleccionar un cirujano');
      setLoading(false);
      return;
    }
    if (!selectedAnestesista) {
      setError('Debe seleccionar un anestesista');
      setLoading(false);
      return;
    }
    const { equipo: _equipo, ...formSinEquipo } = form;
    const data = {
      ...formSinEquipo,
      paciente_id: selectedPaciente.value,
      cirujano_id: selectedCirujano.value,
      anestesista_id: selectedAnestesista.value
    };
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/cirugias`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error((await res.json()).message || 'Error al guardar cirugía');
      setShowForm(false);
      setForm({
        paciente_id: '',
        fecha_programada: fecha,
        hora_programada: '',
        quirofano: '',
        especialidad: '',
        procedimiento: '',
        equipo: '',
        diagnostico_preop: '',
        observaciones: ''
      });
      setSelectedPaciente(null);
      setSelectedCirujano(null);
      setSelectedAnestesista(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVer = (cirugia) => {
    setCirugiaSeleccionada(cirugia);
    setModalOpen(true);
  };

  const handleCerrarModal = () => {
    setModalOpen(false);
    setCirugiaSeleccionada(null);
  };

  const handleEditar = (cirugia) => {
    setEditForm({ ...cirugia });
    setEditModalOpen(true);
    setEditError('');
  };

  const handleEditFormChange = (e) => {
    const { name, value } = e.target;
    setEditForm(f => ({ ...f, [name]: value }));
  };

  const handleGuardarEdicion = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    setEditError('');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/cirugias/${editForm.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editForm)
      });
      if (!res.ok) throw new Error((await res.json()).message || 'Error al actualizar cirugía');
      setEditModalOpen(false);
      setEditForm(null);
      // Refrescar agenda
      setFecha(f => f); // fuerza el useEffect
    } catch (err) {
      setEditError(err.message);
    } finally {
      setEditLoading(false);
    }
  };

  const handleCerrarEditModal = () => {
    setEditModalOpen(false);
    setEditForm(null);
    setEditError('');
  };

  const handleInforme = (cirugia) => {
    setCirugiaInforme(cirugia);
    setInformeText(cirugia.informe_quirurgico || '');
    setInformeModalOpen(true);
    setInformeError('');
    setInformeSuccess('');
  };

  const handleCerrarInformeModal = () => {
    setInformeModalOpen(false);
    setCirugiaInforme(null);
    setInformeText('');
    setInformeError('');
    setInformeSuccess('');
  };

  const handleGuardarInforme = async (e) => {
    e.preventDefault();
    setInformeLoading(true);
    setInformeError('');
    setInformeSuccess('');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/cirugias/${cirugiaInforme.id}/informe`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ informe_quirurgico: informeText })
      });
      if (!res.ok) throw new Error((await res.json()).message || 'Error al guardar informe');
      setInformeSuccess('Informe guardado correctamente');
      setTimeout(() => {
        setInformeModalOpen(false);
        setCirugiaInforme(null);
        setInformeText('');
        setInformeSuccess('');
        setFecha(f => f); // refresca agenda
      }, 1200);
    } catch (err) {
      setInformeError(err.message);
    } finally {
      setInformeLoading(false);
    }
  };

  return (
    <div className={styles.pageContainer}>
      <SidebarQuirofano />
      <main className={styles.mainContent}>
        <div className={styles.container}>
          {/* Header */}
          <div className={styles.header}>
            <h1>🔪 Agenda de Cirugías</h1>
            <div className={styles.headerInfo}>
              <span className={styles.date}>
                {new Date().toLocaleDateString('es-AR', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </span>
            </div>
          </div>

          {/* Estadísticas */}
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <div className={styles.statIcon}>🔪</div>
              <div className={styles.statInfo}>
                <div className={styles.statValue}>{stats.total}</div>
                <div className={styles.statLabel}>Total Cirugías</div>
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statIcon}>⏳</div>
              <div className={styles.statInfo}>
                <div className={styles.statValue}>{stats.pendientes}</div>
                <div className={styles.statLabel}>Pendientes</div>
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statIcon}>🏥</div>
              <div className={styles.statInfo}>
                <div className={styles.statValue}>{stats.enCurso}</div>
                <div className={styles.statLabel}>En Curso</div>
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statIcon}>✅</div>
              <div className={styles.statInfo}>
                <div className={styles.statValue}>{stats.finalizadas}</div>
                <div className={styles.statLabel}>Finalizadas</div>
              </div>
            </div>
          </div>

          {/* Quirófanos */}
          <div className={styles.quirofanosGrid}>
            <div className={styles.quirofanoCard}>
              <div className={styles.quirofanoIcon}>🏥</div>
              <div className={styles.quirofanoInfo}>
                <div className={styles.quirofanoValue}>{stats.q1}</div>
                <div className={styles.quirofanoLabel}>Quirófano Q1</div>
              </div>
            </div>
            <div className={styles.quirofanoCard}>
              <div className={styles.quirofanoIcon}>🏥</div>
              <div className={styles.quirofanoInfo}>
                <div className={styles.quirofanoValue}>{stats.q2}</div>
                <div className={styles.quirofanoLabel}>Quirófano Q2</div>
              </div>
            </div>
          </div>

          {!showForm ? (
            <>
              {/* Filtros */}
              <div className={styles.card}>
                <div className={styles.cardHeader}>
                  <h3>🔍 Filtros de Búsqueda</h3>
                  <p>Filtra las cirugías por fecha, quirófano o estado</p>
                </div>
                <div className={styles.filtrosContainer}>
                  <div className={styles.filtrosGrid}>
                    <div className={styles.formGroup}>
                      <label htmlFor="fecha">📅 Fecha</label>
                      <input 
                        type="date" 
                        id="fecha"
                        value={fecha} 
                        onChange={e => setFecha(e.target.value)}
                        className={styles.filterInput}
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label htmlFor="quirofano">🏥 Quirófano</label>
                      <select 
                        id="quirofano"
                        value={quirofano} 
                        onChange={e => setQuirofano(e.target.value)}
                        className={styles.filterSelect}
                      >
                        <option value="">Todos los quirófanos</option>
                        <option value="Q1">Quirófano Q1</option>
                        <option value="Q2">Quirófano Q2</option>
                      </select>
                    </div>
                    <div className={styles.formGroup}>
                      <label htmlFor="estado">📊 Estado</label>
                      <select 
                        id="estado"
                        value={estado} 
                        onChange={e => setEstado(e.target.value)}
                        className={styles.filterSelect}
                      >
                        <option value="">Todos los estados</option>
                        <option value="pendiente">⏳ Pendiente</option>
                        <option value="en_curso">🏥 En curso</option>
                        <option value="finalizada">✅ Finalizada</option>
                        <option value="cancelada">❌ Cancelada</option>
                      </select>
                    </div>
                  </div>
                  <div className={styles.filtrosActions}>
                    <button 
                      className={styles.nuevaCirugiaButton}
                      onClick={handleNuevaCirugia}
                    >
                      ➕ Programar Nueva Cirugía
                    </button>
                    <div className={styles.resultadosCount}>
                      📊 {cirugias.length} cirugías encontradas
                    </div>
                  </div>
                </div>
              </div>

              {/* Tabla de cirugías */}
              <div className={styles.card}>
                <div className={styles.cardHeader}>
                  <h3>📋 Agenda del Día</h3>
                  <p>Cirugías programadas para {new Date(fecha).toLocaleDateString('es-AR')}</p>
                </div>
                
                {loading ? (
                  <div className={styles.loadingState}>
                    <div className={styles.loadingSpinner}></div>
                    <p>Cargando cirugías...</p>
                  </div>
                ) : error ? (
                  <div className={styles.errorState}>
                    <div className={styles.errorIcon}>❌</div>
                    <h4>Error al cargar datos</h4>
                    <p>{error}</p>
                  </div>
                ) : cirugias.length === 0 ? (
                  <div className={styles.emptyState}>
                    <div className={styles.emptyIcon}>📋</div>
                    <h4>No hay cirugías programadas</h4>
                    <p>No se encontraron cirugías para la fecha seleccionada</p>
                    <button 
                      className={styles.nuevaCirugiaButton}
                      onClick={handleNuevaCirugia}
                    >
                      ➕ Programar Primera Cirugía
                    </button>
                  </div>
                ) : (
                  <div className={styles.tableContainer}>
                    <table className={styles.cirugiasTable}>
                      <thead>
                        <tr>
                          <th>Hora</th>
                          <th>Paciente</th>
                          <th>Procedimiento</th>
                          <th>Anestesista</th>
                          <th>Cirujano</th>
                          <th>Estado</th>
                          <th>Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cirugias.map(c => (
                          <tr key={c.id}>
                            <td>
                              <div className={styles.timeCell}>
                                {c.hora_programada?.slice(0,5)}
                              </div>
                            </td>
                            <td>
                              <div className={styles.patientCell}>
                                <strong>{c.paciente_nombre || '-'}</strong>
                              </div>
                            </td>
                            <td>
                              <div className={styles.procedureCell}>
                                {c.procedimiento}
                              </div>
                            </td>
                            <td>
                              <div className={styles.doctorCell}>
                                {c.anestesista_nombre || '-'}
                              </div>
                            </td>
                            <td>
                              <div className={styles.doctorCell}>
                                {c.cirujano_nombre || '-'}
                              </div>
                            </td>
                            <td>
                              <span className={`${styles.estadoBadge} ${styles[`estado${c.estado?.replace('_', '')}`]}`}>
                                {c.estado?.replace('_', ' ') || 'Sin estado'}
                              </span>
                            </td>
                            <td>
                              <div className={styles.accionesRow}>
                                <Tooltip title="Ver detalles">
                                  <button className={styles.actionButton} onClick={() => handleVer(c)}>
                                    👁️
                                  </button>
                                </Tooltip>
                                <Tooltip title="Editar">
                                  <button className={styles.actionButton} onClick={() => handleEditar(c)}>
                                    ✏️
                                  </button>
                                </Tooltip>
                                <Tooltip title="Informe médico">
                                  <button className={styles.actionButton} onClick={() => handleInforme(c)}>
                                    📄
                                  </button>
                                </Tooltip>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          ) : (
            /* Formulario de nueva cirugía */
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h3>➕ Programar Nueva Cirugía</h3>
                <p>Completa los datos para programar una nueva cirugía</p>
              </div>
              
              <form className={styles.formulario} onSubmit={handleSubmit}>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label htmlFor="paciente">👤 Paciente</label>
                    <Select
                      id="paciente"
                      options={pacientes}
                      onChange={setSelectedPaciente}
                      value={selectedPaciente}
                      placeholder="Buscar paciente por nombre o DNI..."
                      isClearable
                      noOptionsMessage={() => 'No se encontraron pacientes'}
                      className={styles.selectInput}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label htmlFor="fecha_programada">📅 Fecha</label>
                    <input 
                      type="date" 
                      id="fecha_programada"
                      name="fecha_programada" 
                      value={form.fecha_programada} 
                      onChange={handleFormChange} 
                      className={styles.formInput} 
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label htmlFor="hora_programada">🕐 Hora</label>
                    <input 
                      type="time" 
                      id="hora_programada"
                      name="hora_programada" 
                      value={form.hora_programada} 
                      onChange={handleFormChange} 
                      className={styles.formInput} 
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label htmlFor="quirofano">🏥 Quirófano</label>
                    <select 
                      id="quirofano"
                      name="quirofano" 
                      value={form.quirofano} 
                      onChange={handleFormChange} 
                      className={styles.formInput}
                    >
                      <option value="">Seleccionar quirófano</option>
                      <option value="Q1">Quirófano Q1</option>
                      <option value="Q2">Quirófano Q2</option>
                    </select>
                  </div>
                  <div className={styles.formGroup}>
                    <label htmlFor="especialidad">🏥 Especialidad</label>
                    <input 
                      type="text" 
                      id="especialidad"
                      name="especialidad" 
                      value={form.especialidad} 
                      onChange={handleFormChange} 
                      className={styles.formInput} 
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label htmlFor="procedimiento">🔪 Procedimiento</label>
                    <input 
                      type="text" 
                      id="procedimiento"
                      name="procedimiento" 
                      value={form.procedimiento} 
                      onChange={handleFormChange} 
                      className={styles.formInput} 
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label htmlFor="cirujano">👨‍⚕️ Cirujano Principal</label>
                    <Select
                      id="cirujano"
                      options={profesionales}
                      onChange={setSelectedCirujano}
                      value={selectedCirujano}
                      placeholder="Seleccionar cirujano..."
                      isClearable
                      className={styles.selectInput}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label htmlFor="anestesista">💉 Anestesista</label>
                    <Select
                      id="anestesista"
                      options={profesionales}
                      onChange={setSelectedAnestesista}
                      value={selectedAnestesista}
                      placeholder="Seleccionar anestesista..."
                      isClearable
                      className={styles.selectInput}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label htmlFor="diagnostico_preop">🔍 Diagnóstico Preoperatorio</label>
                    <input 
                      type="text" 
                      id="diagnostico_preop"
                      name="diagnostico_preop" 
                      value={form.diagnostico_preop} 
                      onChange={handleFormChange} 
                      className={styles.formInput} 
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label htmlFor="observaciones">📝 Observaciones</label>
                    <textarea 
                      id="observaciones"
                      name="observaciones" 
                      value={form.observaciones} 
                      onChange={handleFormChange} 
                      className={styles.formTextarea}
                      rows="3"
                    />
                  </div>
                </div>
                
                {error && <div className={styles.errorMessage}>{error}</div>}
                
                <div className={styles.formActions}>
                  <button type="button" className={styles.cancelButton} onClick={handleCancelar}>
                    ❌ Cancelar
                  </button>
                  <button type="submit" className={styles.submitButton} disabled={loading}>
                    {loading ? '💾 Guardando...' : '💾 Guardar Cirugía'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Modales */}
          <Modal isOpen={modalOpen} onClose={handleCerrarModal}>
            {cirugiaSeleccionada && (
              <div className={styles.modalContent}>
                <h2>🔍 Detalles de la Cirugía</h2>
                <div className={styles.detallesGrid}>
                  <div className={styles.detalleItem}>
                    <strong>👤 Paciente:</strong> {cirugiaSeleccionada.paciente_nombre}
                  </div>
                  <div className={styles.detalleItem}>
                    <strong>📅 Fecha:</strong> {cirugiaSeleccionada.fecha_programada}
                  </div>
                  <div className={styles.detalleItem}>
                    <strong>🕐 Hora:</strong> {cirugiaSeleccionada.hora_programada?.slice(0,5)}
                  </div>
                  <div className={styles.detalleItem}>
                    <strong>🏥 Quirófano:</strong> {cirugiaSeleccionada.quirofano}
                  </div>
                  <div className={styles.detalleItem}>
                    <strong>🏥 Especialidad:</strong> {cirugiaSeleccionada.especialidad}
                  </div>
                  <div className={styles.detalleItem}>
                    <strong>🔪 Procedimiento:</strong> {cirugiaSeleccionada.procedimiento}
                  </div>
                  <div className={styles.detalleItem}>
                    <strong>👨‍⚕️ Cirujano:</strong> {cirugiaSeleccionada.cirujano_nombre}
                  </div>
                  <div className={styles.detalleItem}>
                    <strong>💉 Anestesista:</strong> {cirugiaSeleccionada.anestesista_nombre}
                  </div>
                  <div className={styles.detalleItem}>
                    <strong>🔍 Diagnóstico:</strong> {cirugiaSeleccionada.diagnostico_preop}
                  </div>
                  <div className={styles.detalleItem}>
                    <strong>📝 Observaciones:</strong> {cirugiaSeleccionada.observaciones}
                  </div>
                  <div className={styles.detalleItem}>
                    <strong>📊 Estado:</strong> 
                    <span className={`${styles.estadoBadge} ${styles[`estado${cirugiaSeleccionada.estado?.replace('_', '')}`]}`}>
                      {cirugiaSeleccionada.estado?.replace('_', ' ')}
                    </span>
                  </div>
                </div>
                <button className={styles.closeButton} onClick={handleCerrarModal}>
                  ✅ Cerrar
                </button>
              </div>
            )}
          </Modal>

          <Modal isOpen={editModalOpen} onClose={handleCerrarEditModal}>
            {editForm && (
              <form className={styles.modalForm} onSubmit={handleGuardarEdicion}>
                <h2>✏️ Editar Cirugía</h2>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label>👤 Paciente</label>
                    <input 
                      type="text" 
                      name="paciente_nombre" 
                      value={editForm.paciente_nombre || ''} 
                      onChange={handleEditFormChange} 
                      className={styles.formInput} 
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>📅 Fecha</label>
                    <input 
                      type="date" 
                      name="fecha_programada" 
                      value={editForm.fecha_programada || ''} 
                      onChange={handleEditFormChange} 
                      className={styles.formInput} 
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>🕐 Hora</label>
                    <input 
                      type="time" 
                      name="hora_programada" 
                      value={editForm.hora_programada || ''} 
                      onChange={handleEditFormChange} 
                      className={styles.formInput} 
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>🏥 Quirófano</label>
                    <select 
                      name="quirofano" 
                      value={editForm.quirofano || ''} 
                      onChange={handleEditFormChange} 
                      className={styles.formInput}
                    >
                      <option value="">Seleccionar</option>
                      <option value="Q1">Quirófano Q1</option>
                      <option value="Q2">Quirófano Q2</option>
                    </select>
                  </div>
                  <div className={styles.formGroup}>
                    <label>🏥 Especialidad</label>
                    <input 
                      type="text" 
                      name="especialidad" 
                      value={editForm.especialidad || ''} 
                      onChange={handleEditFormChange} 
                      className={styles.formInput} 
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>🔪 Procedimiento</label>
                    <input 
                      type="text" 
                      name="procedimiento" 
                      value={editForm.procedimiento || ''} 
                      onChange={handleEditFormChange} 
                      className={styles.formInput} 
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>👨‍⚕️ Cirujano</label>
                    <input 
                      type="text" 
                      name="cirujano_nombre" 
                      value={editForm.cirujano_nombre || ''} 
                      onChange={handleEditFormChange} 
                      className={styles.formInput} 
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>💉 Anestesista</label>
                    <input 
                      type="text" 
                      name="anestesista_nombre" 
                      value={editForm.anestesista_nombre || ''} 
                      onChange={handleEditFormChange} 
                      className={styles.formInput} 
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>🔍 Diagnóstico</label>
                    <input 
                      type="text" 
                      name="diagnostico_preop" 
                      value={editForm.diagnostico_preop || ''} 
                      onChange={handleEditFormChange} 
                      className={styles.formInput} 
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>📝 Observaciones</label>
                    <input 
                      type="text" 
                      name="observaciones" 
                      value={editForm.observaciones || ''} 
                      onChange={handleEditFormChange} 
                      className={styles.formInput} 
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>📊 Estado</label>
                    <select 
                      name="estado" 
                      value={editForm.estado || ''} 
                      onChange={handleEditFormChange} 
                      className={styles.formInput}
                    >
                      <option value="pendiente">⏳ Pendiente</option>
                      <option value="en_curso">🏥 En curso</option>
                      <option value="finalizada">✅ Finalizada</option>
                      <option value="cancelada">❌ Cancelada</option>
                    </select>
                  </div>
                </div>
                {editError && <div className={styles.errorMessage}>{editError}</div>}
                <div className={styles.formActions}>
                  <button type="button" className={styles.cancelButton} onClick={handleCerrarEditModal}>
                    ❌ Cancelar
                  </button>
                  <button type="submit" className={styles.submitButton} disabled={editLoading}>
                    {editLoading ? '💾 Guardando...' : '💾 Guardar Cambios'}
                  </button>
                </div>
              </form>
            )}
          </Modal>

          <Modal isOpen={informeModalOpen} onClose={handleCerrarInformeModal}>
            {cirugiaInforme && (
              <form onSubmit={handleGuardarInforme} className={styles.modalForm}>
                <h2>📄 Informe Médico</h2>
                <div className={styles.informeHeader}>
                  <div><strong>👤 Paciente:</strong> {cirugiaInforme.paciente_nombre}</div>
                  <div><strong>🔪 Procedimiento:</strong> {cirugiaInforme.procedimiento}</div>
                </div>
                {cirugiaInforme.informe_quirurgico ? (
                  <>
                    <div className={styles.informeContent}>
                      <strong>📄 Informe quirúrgico:</strong>
                      <div className={styles.informeText}>{cirugiaInforme.informe_quirurgico}</div>
                    </div>
                    <button type="button" className={styles.closeButton} onClick={handleCerrarInformeModal}>
                      ✅ Cerrar
                    </button>
                  </>
                ) : (
                  <>
                    <div className={styles.formGroup}>
                      <label>📄 Informe quirúrgico</label>
                      <textarea
                        className={styles.formTextarea}
                        value={informeText}
                        onChange={e => setInformeText(e.target.value)}
                        rows="6"
                        placeholder="Describe el procedimiento realizado, hallazgos, complicaciones, etc."
                        required
                      />
                    </div>
                    {informeError && <div className={styles.errorMessage}>{informeError}</div>}
                    {informeSuccess && <div className={styles.successMessage}>{informeSuccess}</div>}
                    <div className={styles.formActions}>
                      <button type="button" className={styles.cancelButton} onClick={handleCerrarInformeModal}>
                        ❌ Cancelar
                      </button>
                      <button type="submit" className={styles.submitButton} disabled={informeLoading}>
                        {informeLoading ? '💾 Guardando...' : '💾 Guardar Informe'}
                      </button>
                    </div>
                  </>
                )}
              </form>
            )}
          </Modal>
        </div>
      </main>
    </div>
  );
};

export default DashboardQuirofano; 
