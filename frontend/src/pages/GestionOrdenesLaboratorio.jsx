import React, { useState, useEffect } from 'react';
import axios from 'axios';
import SidebarLaboratorio from '../components/SidebarLaboratorio';
import styles from '../styles/appLayout.module.css';
import ordenesStyles from './GestionOrdenesLaboratorio.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const GestionOrdenesLaboratorio = () => {
  const [ordenes, setOrdenes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    estado: '',
    medico: '',
    fecha: ''
  });
  const [ordenSeleccionada, setOrdenSeleccionada] = useState(null);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [mensaje, setMensaje] = useState('');

  const token = localStorage.getItem('token');
  const api = axios.create({
    baseURL: API,
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  useEffect(() => {
    cargarOrdenes();
  }, []);

  const cargarOrdenes = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filtros.estado) params.append('estado', filtros.estado);
      if (filtros.medico) params.append('medico_id', filtros.medico);
      if (filtros.fecha) params.append('fecha', filtros.fecha);

      const response = await api.get(`/ordenes-laboratorio?${params.toString()}`);
      setOrdenes(response.data);
    } catch (error) {
      console.error('Error al cargar Órdenes:', error);
      setError('Error al cargar las Órdenes');
    } finally {
      setLoading(false);
    }
  };

  const aplicarFiltros = () => {
    cargarOrdenes();
  };

  const limpiarFiltros = () => {
    setFiltros({ estado: '', medico: '', fecha: '' });
    setTimeout(cargarOrdenes, 100);
  };

  const procesarOrden = async (ordenId, nuevoEstado, resultados = null) => {
    try {
      setProcesando(true);
      const updateData = { estado: nuevoEstado };
      
      if (nuevoEstado === 'completada') {
        updateData.fecha_procesamiento = new Date().toISOString().split('T')[0];
        if (resultados) {
          updateData.resultados = resultados;
        }
      }

      await api.put(`/ordenes-laboratorio/${ordenId}`, updateData);
      setMensaje(`Orden ${nuevoEstado === 'completada' ? 'completada' : 'marcada como en proceso'} exitosamente`);
      setMostrarModal(false);
      setOrdenSeleccionada(null);
      cargarOrdenes();
    } catch (error) {
      console.error('Error al procesar orden:', error);
      setMensaje('Error al procesar la orden');
    } finally {
      setProcesando(false);
    }
  };

  const getEstadoInfo = (estado) => {
    switch (estado) {
      case 'pendiente':
        return { label: 'PENDIENTE', color: '#ff9800', bgColor: '#fff3e0', icon: '⏳' };
      case 'en_proceso':
        return { label: 'EN PROCESO', color: '#2196f3', bgColor: '#e3f2fd', icon: '🔬' };
      case 'completada':
        return { label: 'COMPLETADA', color: '#4caf50', bgColor: '#e8f5e8', icon: '✅' };
      case 'cancelada':
        return { label: 'CANCELADA', color: '#f44336', bgColor: '#ffebee', icon: '❌' };
      default:
        return { label: 'DESCONOCIDO', color: '#757575', bgColor: '#f5f5f5', icon: '❓' };
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No especificada';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return 'Fecha inválida';
    }
  };

  const formatTimeAgo = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffTime = Math.abs(now - date);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) return 'Hace 1 día';
      if (diffDays < 7) return `Hace ${diffDays} días`;
      if (diffDays < 30) return `Hace ${Math.floor(diffDays / 7)} semanas`;
      return `Hace ${Math.floor(diffDays / 30)} meses`;
    } catch {
      return '';
    }
  };

  const ordenesPendientes = ordenes.filter(o => o.estado === 'pendiente');
  const ordenesEnProceso = ordenes.filter(o => o.estado === 'en_proceso');
  const ordenesCompletadas = ordenes.filter(o => o.estado === 'completada');

  if (loading) {
    return (
      <div className={styles.container}>
        <SidebarLaboratorio />
        <div className={styles.mainContent}>
          <div className={styles.card}>
            <div style={{textAlign: 'center', padding: '40px'}}>
              <div className={ordenesStyles.loadingSpinner}></div>
              <p>Cargando Órdenes médicas...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <SidebarLaboratorio />
      <div className={styles.mainContent}>
        <div className={styles.card}>
          <h2 className={styles.title}>Gestión de Órdenes Médicas</h2>
          
          {mensaje && (
            <div className={ordenesStyles.mensaje} style={{
              backgroundColor: mensaje.includes('Error') ? '#ffebee' : '#e8f5e8',
              color: mensaje.includes('Error') ? '#c62828' : '#2e7d32'
            }}>
              {mensaje}
            </div>
          )}

          {/* Estadísticas */}
          <div className={ordenesStyles.statsSection}>
            <div className={ordenesStyles.statCard}>
              <div className={ordenesStyles.statNumber}>{ordenesPendientes.length}</div>
              <div className={ordenesStyles.statLabel}>Pendientes</div>
            </div>
            <div className={ordenesStyles.statCard}>
              <div className={ordenesStyles.statNumber}>{ordenesEnProceso.length}</div>
              <div className={ordenesStyles.statLabel}>En Proceso</div>
            </div>
            <div className={ordenesStyles.statCard}>
              <div className={ordenesStyles.statNumber}>{ordenesCompletadas.length}</div>
              <div className={ordenesStyles.statLabel}>Completadas</div>
            </div>
            <div className={ordenesStyles.statCard}>
              <div className={ordenesStyles.statNumber}>{ordenes.length}</div>
              <div className={ordenesStyles.statLabel}>Total</div>
            </div>
          </div>

          {/* Filtros */}
          <div className={ordenesStyles.filtrosSection}>
            <h3>Filtros</h3>
            <div className={ordenesStyles.filtrosGrid}>
              <div className={ordenesStyles.filtroItem}>
                <label>Estado:</label>
                <select
                  value={filtros.estado}
                  onChange={(e) => setFiltros({...filtros, estado: e.target.value})}
                >
                  <option value="">Todos</option>
                  <option value="pendiente">Pendiente</option>
                  <option value="en_proceso">En Proceso</option>
                  <option value="completada">Completada</option>
                  <option value="cancelada">Cancelada</option>
                </select>
              </div>
              <div className={ordenesStyles.filtroItem}>
                <label>Fecha:</label>
                <input
                  type="date"
                  value={filtros.fecha}
                  onChange={(e) => setFiltros({...filtros, fecha: e.target.value})}
                />
              </div>
              <div className={ordenesStyles.filtroItem}>
                <label>Médico:</label>
                <input
                  type="text"
                  placeholder="Buscar por médico..."
                  value={filtros.medico}
                  onChange={(e) => setFiltros({...filtros, medico: e.target.value})}
                />
              </div>
            </div>
            <div className={ordenesStyles.filtrosActions}>
              <button onClick={aplicarFiltros} className={ordenesStyles.btnAplicar}>
                Aplicar Filtros
              </button>
              <button onClick={limpiarFiltros} className={ordenesStyles.btnLimpiar}>
                Limpiar
              </button>
            </div>
          </div>

          {/* Lista de Órdenes */}
          <div className={ordenesStyles.ordenesSection}>
            <h3>Órdenes Médicas ({ordenes.length})</h3>
            
            {ordenes.length === 0 ? (
              <div className={ordenesStyles.emptyState}>
                <div className={ordenesStyles.emptyIcon}>🔬</div>
                <h3>No hay Órdenes médicas</h3>
                <p>No se encontraron Órdenes con los filtros aplicados</p>
              </div>
            ) : (
              <div className={ordenesStyles.ordenesGrid}>
                {ordenes.map(orden => {
                  const estadoInfo = getEstadoInfo(orden.estado);
                  
                  return (
                    <div key={orden.id} className={ordenesStyles.ordenCard}>
                      <div className={ordenesStyles.ordenHeader}>
                        <div className={ordenesStyles.ordenInfo}>
                          <div className={ordenesStyles.pacienteInfo}>
                            <strong>{orden.paciente_nombre}</strong>
                            <span>DNI: {orden.paciente_dni}</span>
                          </div>
                          <div className={ordenesStyles.medicoInfo}>
                            Dr. {orden.medico_nombre}
                          </div>
                        </div>
                        <div className={ordenesStyles.estadoYcaps}>
                          <div 
                            className={ordenesStyles.estadoBadge}
                            style={{
                              backgroundColor: estadoInfo.bgColor,
                              borderColor: estadoInfo.color,
                              color: estadoInfo.color
                            }}
                          >
                            <span className={ordenesStyles.estadoIcon}>{estadoInfo.icon}</span>
                            <span className={ordenesStyles.estadoLabel}>{estadoInfo.label}</span>
                          </div>
                          {orden.caps_nombre && (
                            <div className={ordenesStyles.capsInfo}>
                              🏘️ {orden.caps_nombre}
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className={ordenesStyles.ordenContent}>
                        <div className={ordenesStyles.fechaInfo}>
                          <span>📅 {formatDate(orden.fecha_solicitud)}</span>
                          <span className={ordenesStyles.timeAgo}>{formatTimeAgo(orden.fecha_solicitud)}</span>
                        </div>
                        
                        <div className={ordenesStyles.analisisList}>
                          <strong>Análisis solicitados:</strong>
                          <ul>
                            {orden.tipos_analisis.map((analisis, index) => (
                              <li key={index}>{analisis}</li>
                            ))}
                          </ul>
                        </div>
                        
                        {orden.observaciones_clinicas && (
                          <div className={ordenesStyles.observaciones}>
                            <strong>Observaciones:</strong>
                            <p>{orden.observaciones_clinicas}</p>
                          </div>
                        )}

                        {orden.resultados && (
                          <div className={ordenesStyles.resultados}>
                            <strong>Resultados:</strong>
                            <p>{orden.resultados}</p>
                          </div>
                        )}
                      </div>

                      <div className={ordenesStyles.ordenActions}>
                        {orden.estado === 'pendiente' && (
                          <>
                            <button
                              onClick={() => {
                                setOrdenSeleccionada(orden);
                                setMostrarModal(true);
                              }}
                              className={ordenesStyles.btnProcesar}
                            >
                              🔬 Iniciar Procesamiento
                            </button>
                          </>
                        )}
                        {orden.estado === 'en_proceso' && (
                          <button
                            onClick={() => {
                              setOrdenSeleccionada(orden);
                              setMostrarModal(true);
                            }}
                            className={ordenesStyles.btnCompletar}
                          >
                            ✅ Completar Análisis
                          </button>
                        )}
                        {orden.estado === 'completada' && (
                          <span className={ordenesStyles.completedLabel}>
                            ✅ Completada el {formatDate(orden.fecha_procesamiento)}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal para procesar orden */}
      {mostrarModal && ordenSeleccionada && (
        <div className={ordenesStyles.modalOverlay}>
          <div className={ordenesStyles.modalContent}>
            <div className={ordenesStyles.modalHeader}>
              <h3>
                {ordenSeleccionada.estado === 'pendiente' ? 'Iniciar Procesamiento' : 'Completar Análisis'}
              </h3>
              <button
                onClick={() => {
                  setMostrarModal(false);
                  setOrdenSeleccionada(null);
                }}
                className={ordenesStyles.closeButton}
              >
                ✕
              </button>
            </div>
            
            <div className={ordenesStyles.modalBody}>
              <div className={ordenesStyles.ordenPreview}>
                <p><strong>Paciente:</strong> {ordenSeleccionada.paciente_nombre}</p>
                <p><strong>Médico:</strong> Dr. {ordenSeleccionada.medico_nombre}</p>
                <p><strong>Análisis:</strong></p>
                <ul>
                  {ordenSeleccionada.tipos_analisis.map((analisis, index) => (
                    <li key={index}>{analisis}</li>
                  ))}
                </ul>
              </div>

              {ordenSeleccionada.estado === 'en_proceso' && (
                <div className={ordenesStyles.resultadosSection}>
                  <label>Resultados del análisis:</label>
                  <textarea
                    placeholder="Ingrese los resultados del análisis..."
                    rows="4"
                    className={ordenesStyles.resultadosTextarea}
                    id="resultadosTextarea"
                  />
                </div>
              )}
            </div>

            <div className={ordenesStyles.modalActions}>
              {ordenSeleccionada.estado === 'pendiente' ? (
                <button
                  onClick={() => procesarOrden(ordenSeleccionada.id, 'en_proceso')}
                  disabled={procesando}
                  className={ordenesStyles.btnConfirmar}
                >
                  {procesando ? 'Procesando...' : 'Iniciar Procesamiento'}
                </button>
              ) : (
                <button
                  onClick={() => {
                    const resultados = document.getElementById('resultadosTextarea')?.value || '';
                    procesarOrden(ordenSeleccionada.id, 'completada', resultados);
                  }}
                  disabled={procesando}
                  className={ordenesStyles.btnConfirmar}
                >
                  {procesando ? 'Completando...' : 'Completar Análisis'}
                </button>
              )}
              <button
                onClick={() => {
                  setMostrarModal(false);
                  setOrdenSeleccionada(null);
                }}
                disabled={procesando}
                className={ordenesStyles.btnCancelar}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionOrdenesLaboratorio; 
