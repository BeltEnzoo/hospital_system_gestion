import React, { useState, useEffect } from 'react';
import SidebarQuirofano from '../components/SidebarQuirofano';
import styles from '../styles/appLayout.module.css';
import modalStyles from '../styles/clinicalModal.module.css';
import Modal from '../components/Modal';
import VisibilityIcon from '@mui/icons-material/Visibility';
import Tooltip from '@mui/material/Tooltip';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const ESTADOS = [
  { value: '', label: 'Todos los estados' },
  { value: 'pendiente', label: '⏳ Pendiente' },
  { value: 'en_curso', label: '🏥 En curso' },
  { value: 'finalizada', label: '✅ Finalizada' },
  { value: 'cancelada', label: '❌ Cancelada' },
];
const QUIROFANOS = [
  { value: '', label: 'Todos los quirófanos' },
  { value: 'Q1', label: '🏥 Quirófano Q1' },
  { value: 'Q2', label: '🏥 Quirófano Q2' },
];

const HistorialCirugias = () => {
  const [busqueda, setBusqueda] = useState('');
  const [fechaDesde, setFechaDesde] = useState('');
  const [fechaHasta, setFechaHasta] = useState('');
  const [estado, setEstado] = useState('');
  const [quirofano, setQuirofano] = useState('');
  const [cirugias, setCirugias] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [cirugiaSeleccionada, setCirugiaSeleccionada] = useState(null);

  const PAGE_SIZE = 10;

  useEffect(() => {
    setPage(1);
    setCirugias([]);
    setHasMore(true);
    fetchCirugias(1, true);
    // eslint-disable-next-line
  }, [busqueda, fechaDesde, fechaHasta, estado, quirofano]);

  const fetchCirugias = async (pageToFetch = 1, reset = false) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (busqueda) params.append('search', busqueda);
      if (fechaDesde) params.append('fecha_desde', fechaDesde);
      if (fechaHasta) params.append('fecha_hasta', fechaHasta);
      if (estado) params.append('estado', estado);
      if (quirofano) params.append('quirofano', quirofano);
      params.append('limit', PAGE_SIZE);
      params.append('offset', (pageToFetch - 1) * PAGE_SIZE);
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/cirugias?${params.toString()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Error al cargar cirugías');
      const data = await res.json();
      if (reset) {
        setCirugias(data);
      } else {
        setCirugias(prev => [...prev, ...data]);
      }
      setHasMore(data.length === PAGE_SIZE);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Calcular estadísticas del historial
  const stats = {
    total: cirugias.length,
    pendientes: cirugias.filter(c => c.estado === 'pendiente').length,
    enCurso: cirugias.filter(c => c.estado === 'en_curso').length,
    finalizadas: cirugias.filter(c => c.estado === 'finalizada').length,
    canceladas: cirugias.filter(c => c.estado === 'cancelada').length,
    q1: cirugias.filter(c => c.quirofano === 'Q1').length,
    q2: cirugias.filter(c => c.quirofano === 'Q2').length
  };

  const handleBuscar = (e) => {
    e.preventDefault();
    setPage(1);
    setCirugias([]);
    setHasMore(true);
    fetchCirugias(1, true);
  };

  const handleLimpiarFiltros = () => {
    setBusqueda('');
    setFechaDesde('');
    setFechaHasta('');
    setEstado('');
    setQuirofano('');
  };

  const handleVer = (cirugia) => {
    setCirugiaSeleccionada(cirugia);
    setModalOpen(true);
  };

  const handleCerrarModal = () => {
    setModalOpen(false);
    setCirugiaSeleccionada(null);
  };

  const handleVerMas = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchCirugias(nextPage);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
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

  const formatTime = (timeString) => {
    if (!timeString) return '-';
    return timeString.slice(0, 5);
  };

  return (
    <div className={styles.pageContainer}>
      <SidebarQuirofano />
      <main className={styles.mainContent}>
        <div className={styles.container}>
          {/* Header */}
          <div className={styles.header}>
            <h1>📋 Historial de Cirugías</h1>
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

          {/* Filtros */}
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <h3>🔍 Filtros de Búsqueda</h3>
              <p>Busca en el historial de cirugías por diferentes criterios</p>
            </div>
            <form onSubmit={handleBuscar} className={styles.filtrosContainer}>
              <div className={styles.filtrosGrid}>
                <div className={styles.formGroup}>
                  <label htmlFor="busqueda">🔍 Buscar</label>
                  <input 
                    type="text" 
                    id="busqueda"
                    value={busqueda} 
                    onChange={e => setBusqueda(e.target.value)} 
                    className={styles.filterInput} 
                    placeholder="Paciente, DNI, procedimiento..." 
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="fechaDesde">📅 Desde</label>
                  <input 
                    type="date" 
                    id="fechaDesde"
                    value={fechaDesde} 
                    onChange={e => setFechaDesde(e.target.value)} 
                    className={styles.filterInput} 
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="fechaHasta">📅 Hasta</label>
                  <input 
                    type="date" 
                    id="fechaHasta"
                    value={fechaHasta} 
                    onChange={e => setFechaHasta(e.target.value)} 
                    className={styles.filterInput} 
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="estado">📊 Estado</label>
                  <select 
                    id="estado"
                    value={estado} 
                    onChange={e => setEstado(e.target.value)} 
                    className={styles.filterSelect}
                  >
                    {ESTADOS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="quirofano">🏥 Quirófano</label>
                  <select 
                    id="quirofano"
                    value={quirofano} 
                    onChange={e => setQuirofano(e.target.value)} 
                    className={styles.filterSelect}
                  >
                    {QUIROFANOS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                  </select>
                </div>
              </div>
              <div className={styles.filtrosActions}>
                <button type="submit" className={styles.nuevaCirugiaButton}>
                  🔍 Buscar
                </button>
                <button 
                  type="button" 
                  className={styles.cancelButton}
                  onClick={handleLimpiarFiltros}
                >
                  🗑️ Limpiar Filtros
                </button>
                <div className={styles.resultadosCount}>
                  📊 {cirugias.length} cirugías encontradas
                </div>
              </div>
            </form>
          </div>

          {/* Tabla de resultados */}
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <h3>📋 Resultados del Historial</h3>
              <p>Cirugías que coinciden con los filtros aplicados</p>
            </div>
            
            {loading && page === 1 ? (
              <div className={styles.loadingState}>
                <div className={styles.loadingSpinner}></div>
                <p>Buscando cirugías...</p>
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
                <h4>No se encontraron cirugías</h4>
                <p>No hay cirugías que coincidan con los filtros aplicados</p>
              </div>
            ) : (
              <>
                <div className={styles.tableContainer}>
                  <table className={styles.cirugiasTable}>
                    <thead>
                      <tr>
                        <th>Fecha</th>
                        <th>Hora</th>
                        <th>Paciente</th>
                        <th>Procedimiento</th>
                        <th>Quirófano</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cirugias.map(c => (
                        <tr key={c.id}>
                          <td>
                            <div className={styles.timeCell}>
                              {formatDate(c.fecha_programada)}
                            </div>
                          </td>
                          <td>
                            <div className={styles.timeCell}>
                              {formatTime(c.hora_programada)}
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
                              {c.quirofano || '-'}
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
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                {hasMore && !loading && cirugias.length > 0 && (
                  <div className={styles.showMoreContainer}>
                    <button className={styles.showMoreButton} onClick={handleVerMas}>
                      📄 Cargar más resultados
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          <Modal isOpen={modalOpen} onClose={handleCerrarModal} size="large">
            {cirugiaSeleccionada && (
              <div className={modalStyles.panel}>
                <div className={modalStyles.header}>
                  <h2 className={modalStyles.title}>
                    <span className={modalStyles.titleIcon}>🔪</span>
                    Detalles de la Cirugía
                  </h2>
                  <button
                    type="button"
                    className={modalStyles.closeBtn}
                    onClick={handleCerrarModal}
                    aria-label="Cerrar"
                  >
                    ✕
                  </button>
                </div>

                <div className={modalStyles.body}>
                  <div className={modalStyles.sections}>
                    <section className={modalStyles.section}>
                      <h4 className={modalStyles.sectionTitle}>👤 Paciente y agenda</h4>
                      <div className={modalStyles.infoList}>
                        <div className={modalStyles.infoRow}>
                          <span className={modalStyles.label}>Paciente</span>
                          <span className={modalStyles.value}>
                            {cirugiaSeleccionada.paciente_nombre}
                          </span>
                        </div>
                        <div className={modalStyles.infoRow}>
                          <span className={modalStyles.label}>Fecha</span>
                          <span className={modalStyles.value}>
                            {formatDate(cirugiaSeleccionada.fecha_programada)}
                          </span>
                        </div>
                        <div className={modalStyles.infoRow}>
                          <span className={modalStyles.label}>Hora</span>
                          <span className={modalStyles.value}>
                            {formatTime(cirugiaSeleccionada.hora_programada)}
                          </span>
                        </div>
                        <div className={modalStyles.infoRow}>
                          <span className={modalStyles.label}>Estado</span>
                          <span className={modalStyles.value}>
                            {cirugiaSeleccionada.estado?.replace('_', ' ')}
                          </span>
                        </div>
                      </div>
                    </section>

                    <section className={modalStyles.section}>
                      <h4 className={modalStyles.sectionTitle}>🏥 Equipo y procedimiento</h4>
                      <div className={modalStyles.infoList}>
                        <div className={modalStyles.infoRow}>
                          <span className={modalStyles.label}>Quirófano</span>
                          <span className={modalStyles.value}>
                            {cirugiaSeleccionada.quirofano || '—'}
                          </span>
                        </div>
                        <div className={modalStyles.infoRow}>
                          <span className={modalStyles.label}>Especialidad</span>
                          <span className={modalStyles.value}>
                            {cirugiaSeleccionada.especialidad || '—'}
                          </span>
                        </div>
                        <div className={modalStyles.infoRow}>
                          <span className={modalStyles.label}>Procedimiento</span>
                          <span className={modalStyles.value}>
                            {cirugiaSeleccionada.procedimiento || '—'}
                          </span>
                        </div>
                        <div className={modalStyles.infoRow}>
                          <span className={modalStyles.label}>Cirujano</span>
                          <span className={modalStyles.value}>
                            {cirugiaSeleccionada.cirujano_nombre || '—'}
                          </span>
                        </div>
                        <div className={modalStyles.infoRow}>
                          <span className={modalStyles.label}>Anestesista</span>
                          <span className={modalStyles.value}>
                            {cirugiaSeleccionada.anestesista_nombre || '—'}
                          </span>
                        </div>
                        <div className={modalStyles.infoRow}>
                          <span className={modalStyles.label}>Diagnóstico</span>
                          <span className={modalStyles.value}>
                            {cirugiaSeleccionada.diagnostico_preop || '—'}
                          </span>
                        </div>
                        <div className={modalStyles.infoRow}>
                          <span className={modalStyles.label}>Observaciones</span>
                          <span className={modalStyles.value}>
                            {cirugiaSeleccionada.observaciones || '—'}
                          </span>
                        </div>
                      </div>
                    </section>

                    <section className={modalStyles.section}>
                      <h4 className={modalStyles.sectionTitle}>📋 Informe quirúrgico</h4>
                      {cirugiaSeleccionada.informe_quirurgico ? (
                        <div className={modalStyles.informeBox}>
                          <pre className={modalStyles.informeText}>
                            {cirugiaSeleccionada.informe_quirurgico}
                          </pre>
                        </div>
                      ) : (
                        <p className={modalStyles.muted}>No cargado</p>
                      )}
                    </section>
                  </div>
                </div>

                <div className={modalStyles.footer}>
                  <button
                    type="button"
                    className={modalStyles.primaryBtn}
                    onClick={handleCerrarModal}
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            )}
          </Modal>
        </div>
      </main>
    </div>
  );
};

export default HistorialCirugias; 
