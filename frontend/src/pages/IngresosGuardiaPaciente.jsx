import React, { useEffect, useState } from 'react';
import styles from '../styles/pacienteClinicoTab.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const IngresosGuardiaPaciente = ({ pacienteId }) => {
  const [ingresos, setIngresos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchIngresos = async () => {
      setLoading(true);
      setError('');
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API}/ingresos-guardia?usuario_id=${pacienteId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) setIngresos(data);
        else setError(data.message || 'Error al cargar ingresos de guardia');
      } catch (err) {
        setError('Error de conexión');
      } finally {
        setLoading(false);
      }
    };
    if (pacienteId) fetchIngresos();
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

  const getUrgenciaInfo = (nivel) => {
    switch (nivel?.toLowerCase()) {
      case 'crítico':
      case 'critico':
        return { icon: '🚨', label: 'Crítico', className: styles.urgenciaCritico };
      case 'urgente':
        return { icon: '⚠️', label: 'Urgente', className: styles.urgenciaUrgente };
      case 'moderado':
        return { icon: '🟡', label: 'Moderado', className: styles.urgenciaModerado };
      case 'leve':
        return { icon: '🟢', label: 'Leve', className: styles.urgenciaLeve };
      default:
        return {
          icon: '❓',
          label: nivel || 'No especificado',
          className: styles.estadoDefault
        };
    }
  };

  const getEstadoInfo = (estado) => {
    switch (estado?.toLowerCase()) {
      case 'en atención':
      case 'en atencion':
        return { icon: '⚡', label: 'En Atención', className: styles.estadoActiva };
      case 'alta':
        return { icon: '✅', label: 'Alta', className: styles.estadoAlta };
      case 'derivado':
        return { icon: '🔄', label: 'Derivado', className: styles.estadoDerivado };
      case 'observación':
      case 'observacion':
        return { icon: '👁️', label: 'En Observación', className: styles.estadoObservacion };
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
          <p>Cargando ingresos de guardia...</p>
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
            <span className={styles.titleIcon}>🚨</span>
            Ingresos por Guardia
          </h3>
          <p className={styles.subtitle}>
            Historial de atenciones de emergencia del paciente
          </p>
        </div>
        <div className={styles.stats}>
          <div className={styles.statItem}>
            <span className={styles.statNumber}>{ingresos.length}</span>
            <span className={styles.statLabel}>Total</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statNumber}>
              {ingresos.filter(i => i.estado?.toLowerCase() === 'alta').length}
            </span>
            <span className={styles.statLabel}>Altas</span>
          </div>
        </div>
      </div>

      <div className={styles.ingresosSection}>
        {ingresos.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>🚨</div>
            <h3>No hay ingresos registrados</h3>
            <p>Este paciente no tiene historial de ingresos por guardia</p>
          </div>
        ) : (
          <div className={styles.ingresosGrid}>
            {ingresos.map(ingreso => {
              const urgenciaInfo = getUrgenciaInfo(ingreso.nivel_urgencia);
              const estadoInfo = getEstadoInfo(ingreso.estado);
              
              return (
                <div key={ingreso.id} className={styles.ingresoCard}>
                  <div className={styles.ingresoHeader}>
                    <div className={styles.ingresoDate}>
                      <span className={styles.dateIcon}>📅</span>
                      <div>
                        <span className={styles.dateValue}>
                          {formatDate(ingreso.fecha_ingreso)}
                        </span>
                        <span className={styles.timeAgo}>
                          {formatTimeAgo(ingreso.fecha_ingreso)}
                        </span>
                      </div>
                    </div>
                    <div className={styles.badgesContainer}>
                      <div className={`${styles.urgenciaBadge} ${urgenciaInfo.className}`}>
                        <span className={styles.badgeIcon}>{urgenciaInfo.icon}</span>
                        <span className={styles.badgeLabel}>{urgenciaInfo.label}</span>
                      </div>
                      <div className={`${styles.estadoBadge} ${estadoInfo.className}`}>
                        <span className={styles.badgeIcon}>{estadoInfo.icon}</span>
                        <span className={styles.badgeLabel}>{estadoInfo.label}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className={styles.ingresoContent}>
                    <div className={styles.ingresoSection}>
                      <h5 className={styles.sectionTitle}>
                        <span className={styles.sectionIcon}>🔍</span>
                        Motivo de Consulta
                      </h5>
                      <p className={styles.sectionContent}>
                        {ingreso.motivo_consulta || 'No especificado'}
                      </p>
                    </div>
                    
                    <div className={styles.ingresoDetails}>
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>Médico de Guardia:</span>
                        <span className={styles.detailValue}>
                          {ingreso.medico_nombre || 'No especificado'}
                        </span>
                      </div>
                      
                      {ingreso.diagnostico && (
                        <div className={styles.detailItem}>
                          <span className={styles.detailLabel}>Diagnóstico:</span>
                          <span className={styles.detailValue}>
                            {ingreso.diagnostico}
                          </span>
                        </div>
                      )}
                      
                      {ingreso.tratamiento && (
                        <div className={styles.detailItem}>
                          <span className={styles.detailLabel}>Tratamiento:</span>
                          <span className={styles.detailValue}>
                            {ingreso.tratamiento}
                          </span>
                        </div>
                      )}
                      
                      {ingreso.observaciones && (
                        <div className={styles.detailItem}>
                          <span className={styles.detailLabel}>Observaciones:</span>
                          <span className={styles.detailValue}>
                            {ingreso.observaciones}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default IngresosGuardiaPaciente; 
