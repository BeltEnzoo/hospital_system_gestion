import React, { useEffect, useState } from 'react';
import Modal from '../components/Modal';
import styles from '../styles/pacienteClinicoTab.module.css';
import modalStyles from '../styles/clinicalModal.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const CirugiasPaciente = ({ pacienteId }) => {
  const [cirugias, setCirugias] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [cirugiaSeleccionada, setCirugiaSeleccionada] = useState(null);

  useEffect(() => {
    const fetchCirugias = async () => {
      setLoading(true);
      setError('');
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API}/cirugias?paciente_id=${pacienteId}`, {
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
    if (pacienteId) fetchCirugias();
  }, [pacienteId]);

  const handleVer = (cirugia) => {
    setCirugiaSeleccionada(cirugia);
    setModalOpen(true);
  };

  const handleCerrarModal = () => {
    setModalOpen(false);
    setCirugiaSeleccionada(null);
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

  const formatTime = (timeString) => {
    if (!timeString) return 'No especificada';
    return timeString.slice(0, 5);
  };

  const formatTimeAgo = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffInDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
      
      if (diffInDays === 0) return 'Hoy';
      if (diffInDays === 1) return 'Ayer';
      if (diffInDays < 7) return `Hace ${diffInDays} días`;
      if (diffInDays < 30) return `Hace ${Math.floor(diffInDays / 7)} semanas`;
      return `Hace ${Math.floor(diffInDays / 30)} meses`;
    } catch {
      return '';
    }
  };

  const getEstadoInfo = (estado) => {
    switch (estado?.toLowerCase()) {
      case 'programada':
        return { icon: '📅', label: 'Programada', className: styles.estadoProgramada };
      case 'en curso':
        return { icon: '⚡', label: 'En Curso', className: styles.estadoEnCurso };
      case 'finalizada':
        return { icon: '✅', label: 'Finalizada', className: styles.estadoCompletada };
      case 'cancelada':
        return { icon: '❌', label: 'Cancelada', className: styles.estadoCancelada };
      default:
        return {
          icon: '❓',
          label: estado || 'No especificado',
          className: styles.estadoDefault
        };
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingContainer}>
          <div className={styles.loadingSpinner}></div>
          <p>Cargando cirugías...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.errorContainer}>
          <span className={styles.errorIcon}>⚠️</span>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <h3 className={styles.title}>
            <span className={styles.titleIcon}>🔪</span>
            Historial de Cirugías
          </h3>
          <p className={styles.subtitle}>
            Registro completo de procedimientos quirúrgicos del paciente
          </p>
        </div>
        <div className={styles.stats}>
          <div className={styles.statItem}>
            <span className={styles.statNumber}>{cirugias.length}</span>
            <span className={styles.statLabel}>Total</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statNumber}>
              {cirugias.filter(c => c.estado?.toLowerCase() === 'finalizada').length}
            </span>
            <span className={styles.statLabel}>Finalizadas</span>
          </div>
        </div>
      </div>

      <div className={styles.cirugiasSection}>
        {cirugias.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>🔪</div>
            <h3>No hay cirugías registradas</h3>
            <p>Este paciente no tiene historial de cirugías en el sistema</p>
          </div>
        ) : (
          <div className={styles.cirugiasGrid}>
            {cirugias.map(cirugia => {
              const estadoInfo = getEstadoInfo(cirugia.estado);
              
              return (
                <div key={cirugia.id} className={styles.cirugiaCard}>
                  <div className={styles.cirugiaHeader}>
                    <div className={styles.cirugiaDate}>
                      <span className={styles.dateIcon}>📅</span>
                      <div>
                        <span className={styles.dateValue}>
                          {formatDate(cirugia.fecha_programada)}
                        </span>
                        <span className={styles.timeAgo}>
                          {formatTimeAgo(cirugia.fecha_programada)}
                        </span>
                      </div>
                    </div>
                    <div className={`${styles.estadoBadge} ${estadoInfo.className}`}>
                      <span className={styles.estadoIcon}>{estadoInfo.icon}</span>
                      <span className={styles.estadoLabel}>{estadoInfo.label}</span>
                    </div>
                  </div>
                  
                  <div className={styles.cirugiaContent}>
                    <div className={styles.cirugiaSection}>
                      <h5 className={styles.sectionTitle}>
                        <span className={styles.sectionIcon}>🔪</span>
                        Procedimiento
                      </h5>
                      <p className={styles.sectionContent}>
                        {cirugia.procedimiento || 'No especificado'}
                      </p>
                    </div>
                    
                    <div className={styles.cirugiaDetails}>
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>Hora:</span>
                        <span className={styles.detailValue}>
                          {formatTime(cirugia.hora_programada)}
                        </span>
                      </div>
                      
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>Quirófano:</span>
                        <span className={styles.detailValue}>
                          {cirugia.quirofano || 'No especificado'}
                        </span>
                      </div>
                      
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>Especialidad:</span>
                        <span className={styles.detailValue}>
                          {cirugia.especialidad || 'No especificada'}
                        </span>
                      </div>
                      
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>Cirujano:</span>
                        <span className={styles.detailValue}>
                          {cirugia.cirujano_nombre || 'No especificado'}
                        </span>
                      </div>
                      
                      {cirugia.anestesista_nombre && (
                        <div className={styles.detailItem}>
                          <span className={styles.detailLabel}>Anestesista:</span>
                          <span className={styles.detailValue}>
                            {cirugia.anestesista_nombre}
                          </span>
                        </div>
                      )}
                    </div>
                    
                    {cirugia.diagnostico_preop && (
                      <div className={styles.cirugiaSection}>
                        <h5 className={styles.sectionTitle}>
                          <span className={styles.sectionIcon}>🔍</span>
                          Diagnóstico Preoperatorio
                        </h5>
                        <p className={styles.sectionContent}>
                          {cirugia.diagnostico_preop}
                        </p>
                      </div>
                    )}
                    
                    {cirugia.observaciones && (
                      <div className={styles.cirugiaSection}>
                        <h5 className={styles.sectionTitle}>
                          <span className={styles.sectionIcon}>📝</span>
                          Observaciones
                        </h5>
                        <p className={styles.sectionContent}>
                          {cirugia.observaciones}
                        </p>
                      </div>
                    )}
                  </div>
                  
                  <div className={styles.cirugiaActions}>
                    <button 
                      onClick={() => handleVer(cirugia)}
                      className={styles.detailsButton}
                    >
                      <span className={styles.buttonIcon}>👁️</span>
                      Ver Detalles Completos
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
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
                  <h4 className={modalStyles.sectionTitle}>📅 Información General</h4>
                  <div className={modalStyles.infoList}>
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
                        {cirugiaSeleccionada.estado}
                      </span>
                    </div>
                  </div>
                </section>

                <section className={modalStyles.section}>
                  <h4 className={modalStyles.sectionTitle}>🏥 Ubicación y Personal</h4>
                  <div className={modalStyles.infoList}>
                    <div className={modalStyles.infoRow}>
                      <span className={modalStyles.label}>Quirófano</span>
                      <span className={modalStyles.value}>
                        {cirugiaSeleccionada.quirofano || 'No especificado'}
                      </span>
                    </div>
                    <div className={modalStyles.infoRow}>
                      <span className={modalStyles.label}>Especialidad</span>
                      <span className={modalStyles.value}>
                        {cirugiaSeleccionada.especialidad || 'No especificada'}
                      </span>
                    </div>
                    <div className={modalStyles.infoRow}>
                      <span className={modalStyles.label}>Cirujano</span>
                      <span className={modalStyles.value}>
                        {cirugiaSeleccionada.cirujano_nombre || 'No especificado'}
                      </span>
                    </div>
                    {cirugiaSeleccionada.anestesista_nombre && (
                      <div className={modalStyles.infoRow}>
                        <span className={modalStyles.label}>Anestesista</span>
                        <span className={modalStyles.value}>
                          {cirugiaSeleccionada.anestesista_nombre}
                        </span>
                      </div>
                    )}
                  </div>
                </section>

                <section className={modalStyles.section}>
                  <h4 className={modalStyles.sectionTitle}>🔪 Procedimiento</h4>
                  <div className={modalStyles.infoList}>
                    <div className={modalStyles.infoRow}>
                      <span className={modalStyles.label}>Procedimiento</span>
                      <span className={modalStyles.value}>
                        {cirugiaSeleccionada.procedimiento || 'No especificado'}
                      </span>
                    </div>
                    {cirugiaSeleccionada.diagnostico_preop && (
                      <div className={modalStyles.infoRow}>
                        <span className={modalStyles.label}>Diagnóstico preop.</span>
                        <span className={modalStyles.value}>
                          {cirugiaSeleccionada.diagnostico_preop}
                        </span>
                      </div>
                    )}
                    {cirugiaSeleccionada.observaciones && (
                      <div className={modalStyles.infoRow}>
                        <span className={modalStyles.label}>Observaciones</span>
                        <span className={modalStyles.value}>
                          {cirugiaSeleccionada.observaciones}
                        </span>
                      </div>
                    )}
                  </div>
                </section>

                {cirugiaSeleccionada.informe_quirurgico && (
                  <section className={modalStyles.section}>
                    <h4 className={modalStyles.sectionTitle}>📋 Informe Quirúrgico</h4>
                    <div className={modalStyles.informeBox}>
                      <pre className={modalStyles.informeText}>
                        {cirugiaSeleccionada.informe_quirurgico}
                      </pre>
                    </div>
                  </section>
                )}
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
  );
};

export default CirugiasPaciente; 
