import React, { useState, useEffect } from 'react';
import axios from 'axios';
import SidebarLaboratorio from '../components/SidebarLaboratorio';
import styles from '../styles/appLayout.module.css';
import turnosStyles from './GestionTurnosLaboratorio.module.css';

const GestionTurnosLaboratorio = () => {
  const [turnos, setTurnos] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [pacienteSeleccionado, setPacienteSeleccionado] = useState(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [formulario, setFormulario] = useState({
    fecha_turno: '',
    hora_turno: '',
    tipo_analisis: '',
    observaciones: '',
    medico_solicitante: '',
    orden_escaneada: ''
  });
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [uploadingFile, setUploadingFile] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const tiposAnalisis = [
    'Hemograma completo',
    'Glucemia en ayunas',
    'Perfil lipídico',
    'Análisis de orina',
    'Cultivo bacteriológico',
    'Análisis de heces',
    'Perfil hepático',
    'Perfil renal',
    'Análisis de tiroides',
    'Análisis de coagulación',
    'Otro'
  ];

  const token = localStorage.getItem('token');

  // Configurar axios con el token
  const api = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}`,
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  // Cargar turnos al montar el componente
  useEffect(() => {
    cargarTurnos();
  }, []);

  // Buscar pacientes cuando cambie la búsqueda
  useEffect(() => {
    if (busqueda.length >= 3) {
      buscarPacientes();
    } else {
      setPacientes([]);
    }
  }, [busqueda]);

  const cargarTurnos = async () => {
    try {
      setLoading(true);
      const response = await api.get('/laboratorio/turnos');
      setTurnos(response.data);
    } catch (error) {
      console.error('Error al cargar turnos:', error);
      setMensaje('Error al cargar los turnos');
    } finally {
      setLoading(false);
    }
  };

  const buscarPacientes = async () => {
    try {
      const response = await api.get(`/usuarios?search=${busqueda}`);
      setPacientes(response.data);
    } catch (error) {
      console.error('Error al buscar pacientes:', error);
    }
  };

  const seleccionarPaciente = (paciente) => {
    setPacienteSeleccionado(paciente);
    setBusqueda(paciente.nombre_completo);
    setPacientes([]);
    setMostrarFormulario(true);
  };

  const crearTurno = async (e) => {
    e.preventDefault();
    if (!pacienteSeleccionado) {
      setMensaje('Debe seleccionar un paciente');
      return;
    }

    try {
      setLoading(true);
      const turnoData = {
        ...formulario,
        paciente_id: pacienteSeleccionado.id
      };

      await api.post('/laboratorio/turnos', turnoData);
      setMensaje('Turno creado exitosamente');
      setFormulario({
        fecha_turno: '',
        hora_turno: '',
        tipo_analisis: '',
        observaciones: '',
        medico_solicitante: '',
        orden_escaneada: ''
      });
      setPacienteSeleccionado(null);
      setBusqueda('');
      setMostrarFormulario(false);
      cargarTurnos();
    } catch (error) {
      console.error('Error al crear turno:', error);
      setMensaje(error.response?.data?.message || 'Error al crear el turno');
    } finally {
      setLoading(false);
    }
  };

  const actualizarEstadoTurno = async (turnoId, nuevoEstado) => {
    try {
      await api.put(`/laboratorio/turnos/${turnoId}`, { estado: nuevoEstado });
      setMensaje('Estado actualizado exitosamente');
      cargarTurnos();
    } catch (error) {
      console.error('Error al actualizar estado:', error);
      setMensaje('Error al actualizar el estado');
    }
  };

  const cancelarTurno = async (turnoId) => {
    if (window.confirm('¿Está seguro de que desea cancelar este turno?')) {
      try {
        await api.delete(`/laboratorio/turnos/${turnoId}`);
        setMensaje('Turno cancelado exitosamente');
        cargarTurnos();
      } catch (error) {
        console.error('Error al cancelar turno:', error);
        setMensaje('Error al cancelar el turno');
      }
    }
  };

  const enviarRecordatorios = async () => {
    if (window.confirm('¿Está seguro de que desea enviar recordatorios a todos los pacientes con turnos confirmados para mañana?')) {
      try {
        setLoading(true);
        await api.post('/laboratorio/recordatorios');
        setMensaje('Recordatorios enviados exitosamente');
      } catch (error) {
        console.error('Error al enviar recordatorios:', error);
        setMensaje('Error al enviar recordatorios');
      } finally {
        setLoading(false);
      }
    }
  };

  const subirArchivo = async (file) => {
    try {
      setUploadingFile(true);
      const formData = new FormData();
      formData.append('orden', file);

      const response = await api.post('/laboratorio/subir-orden', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setFormulario(prev => ({
        ...prev,
        orden_escaneada: response.data.fileName
      }));
      
      setMensaje('Archivo subido correctamente');
    } catch (error) {
      console.error('Error al subir archivo:', error);
      setMensaje('Error al subir archivo');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      subirArchivo(file);
    }
  };

  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'pendiente': return '#ff9800';
      case 'confirmado': return '#2196f3';
      case 'completado': return '#4caf50';
      case 'cancelado': return '#f44336';
      default: return '#757575';
    }
  };

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-ES');
  };

  const formatearHora = (hora) => {
    return hora.substring(0, 5);
  };

  return (
    <div className={styles.container}>
      <SidebarLaboratorio />
      <div className={styles.mainContent}>
        <div className={styles.card}>
          {/* Header */}
          <div className={turnosStyles.pageHeader}>
            <h1 className={turnosStyles.pageTitle}>Gestión de Turnos - Laboratorio</h1>
            <p className={turnosStyles.pageSubtitle}>Crear y administrar turnos para análisis clínicos</p>
          </div>
          
          {mensaje && (
            <div className={`${turnosStyles.mensaje} ${mensaje.includes('Error') ? turnosStyles.mensajeError : turnosStyles.mensajeExito}`}>
              {mensaje}
            </div>
          )}

          {/* Estadísticas */}
          <div className={turnosStyles.statsSection}>
            <div className={turnosStyles.statCard}>
              <span className={turnosStyles.statNumber}>{turnos.length}</span>
              <span className={turnosStyles.statLabel}>Total Turnos</span>
            </div>
            <div className={turnosStyles.statCard}>
              <span className={turnosStyles.statNumber}>{turnos.filter(t => t.estado === 'pendiente').length}</span>
              <span className={turnosStyles.statLabel}>Pendientes</span>
            </div>
            <div className={turnosStyles.statCard}>
              <span className={turnosStyles.statNumber}>{turnos.filter(t => t.estado === 'confirmado').length}</span>
              <span className={turnosStyles.statLabel}>Confirmados</span>
            </div>
            <div className={turnosStyles.statCard}>
              <span className={turnosStyles.statNumber}>{turnos.filter(t => t.estado === 'completado').length}</span>
              <span className={turnosStyles.statLabel}>Completados</span>
            </div>
          </div>

          {/* Botón de recordatorios */}
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <button
              onClick={enviarRecordatorios}
              disabled={loading}
              className={turnosStyles.btnPrimario}
              style={{ 
                backgroundColor: '#28a745', 
                borderColor: '#28a745',
                padding: '12px 24px',
                fontSize: '1rem'
              }}
            >
              📱 Enviar Recordatorios
              {turnos.filter(t => t.estado === 'confirmado' && t.paciente_telefono).length > 0 && (
                <span style={{ 
                  marginLeft: '8px', 
                  backgroundColor: 'rgba(255,255,255,0.2)', 
                  padding: '2px 8px', 
                  borderRadius: '12px',
                  fontSize: '0.8rem'
                }}>
                  ({turnos.filter(t => t.estado === 'confirmado' && t.paciente_telefono).length} pacientes)
                </span>
              )}
            </button>
          </div>

          {/* Sección de búsqueda y creación de turnos */}
          <div className={turnosStyles.searchSection}>
            <h3 className={turnosStyles.searchTitle}>
              🔍 Buscar Paciente
            </h3>
            
            {/* Búsqueda de pacientes */}
            <div className={turnosStyles.campoBusqueda}>
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Ingrese DNI, nombre o email del paciente..."
                className={turnosStyles.inputBusqueda}
              />
              
              {/* Lista de pacientes encontrados */}
              {pacientes.length > 0 && (
                <div className={turnosStyles.pacienteList}>
                  {pacientes.map((paciente) => (
                    <div
                      key={paciente.id}
                      onClick={() => seleccionarPaciente(paciente)}
                      className={turnosStyles.pacienteItem}
                    >
                      <div className={turnosStyles.pacienteInfo}>
                        <span className={turnosStyles.pacienteNombre}>{paciente.nombre_completo}</span>
                        <span className={turnosStyles.pacienteDNI}>DNI: {paciente.dni}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Formulario de turno */}
            {mostrarFormulario && pacienteSeleccionado && (
              <form onSubmit={crearTurno} className={turnosStyles.formularioTurno}>
                <h4 className={turnosStyles.formularioTitle}>
                  📅 Crear Turno para: {pacienteSeleccionado.nombre_completo}
                </h4>
                
                <div className={turnosStyles.gridFormulario}>
                  <div className={turnosStyles.campoFormulario}>
                    <label className={turnosStyles.label}>
                      Fecha del turno:
                    </label>
                    <input
                      type="date"
                      value={formulario.fecha_turno}
                      onChange={(e) => setFormulario({...formulario, fecha_turno: e.target.value})}
                      required
                      className={turnosStyles.input}
                    />
                  </div>
                  
                  <div className={turnosStyles.campoFormulario}>
                    <label className={turnosStyles.label}>
                      Hora del turno:
                    </label>
                    <input
                      type="time"
                      value={formulario.hora_turno}
                      onChange={(e) => setFormulario({...formulario, hora_turno: e.target.value})}
                      required
                      className={turnosStyles.input}
                    />
                  </div>
                </div>

                <div className={turnosStyles.campoFormulario}>
                  <label className={turnosStyles.label}>
                    Tipo de análisis:
                  </label>
                  <select
                    value={formulario.tipo_analisis}
                    onChange={(e) => setFormulario({...formulario, tipo_analisis: e.target.value})}
                    required
                    className={turnosStyles.select}
                  >
                    <option value="">Seleccione un tipo de análisis</option>
                    {tiposAnalisis.map((tipo) => (
                      <option key={tipo} value={tipo}>{tipo}</option>
                    ))}
                  </select>
                </div>

                <div className={turnosStyles.campoFormulario}>
                  <label className={turnosStyles.label}>
                    Observaciones:
                  </label>
                  <textarea
                    value={formulario.observaciones}
                    onChange={(e) => setFormulario({...formulario, observaciones: e.target.value})}
                    rows="3"
                    className={turnosStyles.textarea}
                    placeholder="Observaciones adicionales sobre el turno..."
                  />
                </div>

                <div className={turnosStyles.gridFormulario}>
                  <div className={turnosStyles.campoFormulario}>
                    <label className={turnosStyles.label}>
                      👨‍⚕️ Médico que solicita:
                    </label>
                    <input
                      type="text"
                      value={formulario.medico_solicitante}
                      onChange={(e) => setFormulario({...formulario, medico_solicitante: e.target.value})}
                      placeholder="Nombre del médico que solicita el análisis..."
                      className={turnosStyles.input}
                    />
                  </div>
                  
                  <div className={turnosStyles.campoFormulario}>
                    <label className={turnosStyles.label}>
                      📄 Cargar orden escaneada:
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        disabled={uploadingFile}
                        style={{ 
                          flex: 1,
                          padding: '8px',
                          border: '1px solid #ddd',
                          borderRadius: '4px',
                          fontSize: '14px'
                        }}
                      />
                      {uploadingFile && (
                        <div style={{ 
                          width: '20px', 
                          height: '20px', 
                          border: '2px solid #f3f3f3',
                          borderTop: '2px solid #667eea',
                          borderRadius: '50%',
                          animation: 'spin 1s linear infinite'
                        }}></div>
                      )}
                    </div>
                    {formulario.orden_escaneada && (
                      <small style={{ color: '#28a745', marginTop: '5px', display: 'block' }}>
                        ✅ Archivo cargado: {formulario.orden_escaneada}
                      </small>
                    )}
                  </div>
                </div>

                <div className={turnosStyles.botonesFormulario}>
                  <button
                    type="submit"
                    disabled={loading}
                    className={turnosStyles.btnPrimario}
                  >
                    {loading ? 'Creando...' : 'Crear Turno'}
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => {
                      setMostrarFormulario(false);
                      setPacienteSeleccionado(null);
                      setBusqueda('');
                      setFormulario({
                        fecha_turno: '',
                        hora_turno: '',
                        tipo_analisis: '',
                        observaciones: '',
                        medico_solicitante: '',
                        orden_escaneada: ''
                      });
                    }}
                    className={turnosStyles.btnSecundario}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Lista de turnos */}
          <div className={turnosStyles.turnosSection}>
            <h3 className={turnosStyles.turnosTitle}>
              📋 Turnos Programados ({turnos.length})
            </h3>
            
            {loading ? (
              <div style={{ textAlign: 'center', color: '#666', padding: '40px' }}>
                <div className={turnosStyles.loadingSpinner}></div>
                <p>Cargando turnos...</p>
              </div>
            ) : turnos.length === 0 ? (
              <div style={{ textAlign: 'center', color: '#666', padding: '40px' }}>
                <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📅</div>
                <h3>No hay turnos programados</h3>
                <p>Comience creando el primer turno para un paciente</p>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className={turnosStyles.tablaTurnos}>
                  <thead>
                    <tr>
                      <th>Paciente</th>
                      <th>DNI</th>
                      <th>Teléfono</th>
                      <th>Fecha</th>
                      <th>Hora</th>
                      <th>Tipo de Análisis</th>
                      <th>Médico</th>
                      <th>Orden</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {turnos.map((turno) => (
                      <tr key={turno.id}>
                        <td>{turno.paciente_nombre}</td>
                        <td>{turno.paciente_dni}</td>
                        <td>
                          {turno.paciente_telefono ? (
                            <span style={{ color: '#28a745', fontWeight: 'bold' }}>📱 {turno.paciente_telefono}</span>
                          ) : (
                            <span style={{ color: '#dc3545', fontStyle: 'italic' }}>Sin teléfono</span>
                          )}
                        </td>
                        <td>{formatearFecha(turno.fecha_turno)}</td>
                        <td>{formatearHora(turno.hora_turno)}</td>
                        <td>{turno.tipo_analisis}</td>
                        <td>
                          {turno.medico_solicitante ? (
                            <span style={{ color: '#667eea', fontWeight: '500' }}>
                              👨‍⚕️ {turno.medico_solicitante}
                            </span>
                          ) : (
                            <span style={{ color: '#999', fontStyle: 'italic' }}>No especificado</span>
                          )}
                        </td>
                        <td>
                          {turno.orden_escaneada ? (
                            <span style={{ color: '#28a745', fontWeight: '500' }}>
                              📄 Orden cargada
                            </span>
                          ) : (
                            <span style={{ color: '#999', fontStyle: 'italic' }}>Sin orden</span>
                          )}
                        </td>
                        <td>
                          <span className={`${turnosStyles.estadoBadge} ${
                            turno.estado === 'pendiente' ? turnosStyles.estadoPendiente :
                            turno.estado === 'confirmado' ? turnosStyles.estadoConfirmado :
                            turno.estado === 'completado' ? turnosStyles.estadoCompletado :
                            turnosStyles.estadoCancelado
                          }`}>
                            {turno.estado.toUpperCase()}
                          </span>
                        </td>
                        <td>
                          <div className={turnosStyles.botonesAccion}>
                            {turno.estado === 'pendiente' && (
                              <>
                                <button
                                  onClick={() => actualizarEstadoTurno(turno.id, 'confirmado')}
                                  className={`${turnosStyles.btnAccion} ${turnosStyles.btnConfirmar}`}
                                >
                                  Confirmar
                                </button>
                                <button
                                  onClick={() => cancelarTurno(turno.id)}
                                  className={`${turnosStyles.btnAccion} ${turnosStyles.btnCancelar}`}
                                >
                                  Cancelar
                                </button>
                              </>
                            )}
                            {turno.estado === 'confirmado' && (
                              <button
                                onClick={() => actualizarEstadoTurno(turno.id, 'completado')}
                                className={`${turnosStyles.btnAccion} ${turnosStyles.btnCompletar}`}
                              >
                                Completar
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GestionTurnosLaboratorio; 
