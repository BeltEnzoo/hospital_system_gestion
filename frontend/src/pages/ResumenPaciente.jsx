import React, { useEffect, useState } from 'react';
import styles from './ResumenPaciente.module.css';
import modalStyles from '../styles/clinicalModal.module.css';
import Modal from '../components/Modal';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const ResumenPaciente = ({ pacienteId }) => {
  const [resumen, setResumen] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalInformeOpen, setModalInformeOpen] = useState(false);
  const [informeTexto, setInformeTexto] = useState('');

  useEffect(() => {
    const fetchResumen = async () => {
      setLoading(true);
      setError('');
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API}/usuarios/${pacienteId}/resumen`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) setResumen(data);
        else setError(data.message || 'Error al cargar el resumen');
      } catch (err) {
        setError('Error de conexión');
      } finally {
        setLoading(false);
      }
    };
    if (pacienteId) fetchResumen();
  }, [pacienteId]);

  const formatDate = (dateString) => {
    if (!dateString) return 'No especificada';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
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

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingContainer}>
          <div className={styles.loadingSpinner}></div>
          <p>Cargando resumen clínico...</p>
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

  if (!resumen) {
    return (
      <div className={styles.container}>
        <div className={styles.emptyContainer}>
          <span className={styles.emptyIcon}>📋</span>
          <p>No hay datos de resumen disponibles</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <h3 className={styles.title}>
            <span className={styles.titleIcon}>📊</span>
            Resumen Clínico
          </h3>
          <p className={styles.subtitle}>
            Información médica resumida del paciente
          </p>
        </div>
      </div>

      <div className={styles.resumenGrid}>
        {/* Alergias */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.cardIcon}>⚠️</span>
            <h4 className={styles.cardTitle}>Alergias</h4>
          </div>
          <div className={styles.cardContent}>
            {resumen.alergias && resumen.alergias.length > 0 ? (
              <div className={styles.alergiasList}>
                {resumen.alergias.map((alergia, index) => (
                  <div key={index} className={styles.alergiaItem}>
                    <span className={styles.alergiaIcon}>💊</span>
                    {alergia}
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.emptyState}>
                <span className={styles.emptyStateIcon}>✅</span>
                <p>Sin alergias registradas</p>
              </div>
            )}
          </div>
        </div>

        {/* Última Consulta */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.cardIcon}>👨‍⚕️</span>
            <h4 className={styles.cardTitle}>Última Consulta</h4>
          </div>
          <div className={styles.cardContent}>
            {resumen.ultima_consulta ? (
              <div className={styles.infoGrid}>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Fecha</span>
                  <span className={styles.infoValue}>{formatDate(resumen.ultima_consulta.fecha)}</span>
                  <span className={styles.timeAgo}>{formatTimeAgo(resumen.ultima_consulta.fecha)}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Motivo</span>
                  <span className={styles.infoValue}>{resumen.ultima_consulta.motivo_consulta}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Diagnóstico</span>
                  <span className={styles.infoValue}>{resumen.ultima_consulta.diagnostico || 'No especificado'}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Profesional</span>
                  <span className={styles.infoValue}>{resumen.ultima_consulta.profesional_nombre || 'No especificado'}</span>
                </div>
              </div>
            ) : (
              <div className={styles.emptyState}>
                <span className={styles.emptyStateIcon}>📋</span>
                <p>Sin consultas registradas</p>
              </div>
            )}
          </div>
        </div>

        {/* Último Ingreso Guardia */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.cardIcon}>🚨</span>
            <h4 className={styles.cardTitle}>Último Ingreso Guardia</h4>
          </div>
          <div className={styles.cardContent}>
            {resumen.ultimo_ingreso_guardia ? (
              <div className={styles.infoGrid}>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Fecha</span>
                  <span className={styles.infoValue}>{formatDate(resumen.ultimo_ingreso_guardia.fecha_ingreso)}</span>
                  <span className={styles.timeAgo}>{formatTimeAgo(resumen.ultimo_ingreso_guardia.fecha_ingreso)}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Motivo</span>
                  <span className={styles.infoValue}>{resumen.ultimo_ingreso_guardia.motivo_consulta}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Estado</span>
                  <span className={`${styles.statusBadge} ${styles[resumen.ultimo_ingreso_guardia.estado?.toLowerCase()] || styles.default}`}>
                    {resumen.ultimo_ingreso_guardia.estado || 'No especificado'}
                  </span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Médico</span>
                  <span className={styles.infoValue}>{resumen.ultimo_ingreso_guardia.medico_guardia || 'No especificado'}</span>
                </div>
              </div>
            ) : (
              <div className={styles.emptyState}>
                <span className={styles.emptyStateIcon}>🚨</span>
                <p>Sin ingresos por guardia</p>
              </div>
            )}
          </div>
        </div>

        {/* Última Internación */}
        {resumen.ultima_internacion && (
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <span className={styles.cardIcon}>🏥</span>
              <h4 className={styles.cardTitle}>Última Internación</h4>
            </div>
            <div className={styles.cardContent}>
              <div className={styles.infoGrid}>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Fecha Ingreso</span>
                  <span className={styles.infoValue}>{formatDate(resumen.ultima_internacion.fecha_ingreso)}</span>
                  <span className={styles.timeAgo}>{formatTimeAgo(resumen.ultima_internacion.fecha_ingreso)}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Motivo</span>
                  <span className={styles.infoValue}>{resumen.ultima_internacion.motivo_ingreso}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Estado</span>
                  <span className={`${styles.statusBadge} ${styles[resumen.ultima_internacion.estado?.toLowerCase()] || styles.default}`}>
                    {resumen.ultima_internacion.estado || 'No especificado'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Última Cirugía */}
        {resumen.ultima_cirugia && (
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <span className={styles.cardIcon}>🔪</span>
              <h4 className={styles.cardTitle}>Última Cirugía</h4>
            </div>
            <div className={styles.cardContent}>
              <div className={styles.infoGrid}>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Fecha</span>
                  <span className={styles.infoValue}>
                    {resumen.ultima_cirugia.fecha_programada} {resumen.ultima_cirugia.hora_programada?.slice(0,5)}
                  </span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Procedimiento</span>
                  <span className={styles.infoValue}>{resumen.ultima_cirugia.procedimiento}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Estado</span>
                  <span className={`${styles.statusBadge} ${styles[resumen.ultima_cirugia.estado?.toLowerCase()] || styles.default}`}>
                    {resumen.ultima_cirugia.estado}
                  </span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Quirófano</span>
                  <span className={styles.infoValue}>{resumen.ultima_cirugia.quirofano}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Cirujano</span>
                  <span className={styles.infoValue}>{resumen.ultima_cirugia.cirujano_nombre || 'No especificado'}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Anestesista</span>
                  <span className={styles.infoValue}>{resumen.ultima_cirugia.anestesista_nombre || 'No especificado'}</span>
                </div>
                {resumen.ultima_cirugia.informe_quirurgico && (
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Informe</span>
                    <button 
                      className={styles.readButton}
                      onClick={() => {
                        setInformeTexto(resumen.ultima_cirugia.informe_quirurgico);
                        setModalInformeOpen(true);
                      }}
                    >
                      📄 Leer informe
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <Modal
        isOpen={modalInformeOpen}
        onClose={() => setModalInformeOpen(false)}
        size="large"
      >
        <div className={modalStyles.panel}>
          <div className={modalStyles.header}>
            <h2 className={modalStyles.title}>
              <span className={modalStyles.titleIcon}>📋</span>
              Informe Quirúrgico
            </h2>
            <button
              type="button"
              className={modalStyles.closeBtn}
              onClick={() => setModalInformeOpen(false)}
              aria-label="Cerrar"
            >
              ✕
            </button>
          </div>
          <div className={modalStyles.body}>
            <div className={modalStyles.informeBox}>
              <pre className={modalStyles.informeText}>{informeTexto}</pre>
            </div>
          </div>
          <div className={modalStyles.footer}>
            <button
              type="button"
              className={modalStyles.primaryBtn}
              onClick={() => setModalInformeOpen(false)}
            >
              Cerrar
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ResumenPaciente; 
