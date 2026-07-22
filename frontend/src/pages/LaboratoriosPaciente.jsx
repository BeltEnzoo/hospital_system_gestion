import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useContextoTrabajo } from '../hooks/useContextoTrabajo';
import styles from '../styles/pacienteClinicoTab.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const LaboratoriosPaciente = ({ pacienteId }) => {
  const { getCapsId, isCapsMode, getCapsNombre } = useContextoTrabajo();
  const [ordenes, setOrdenes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formulario, setFormulario] = useState({
    tipos_analisis: [],
    observaciones_clinicas: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [mensaje, setMensaje] = useState('');

  const tiposAnalisisDisponibles = [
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
    'Glicemia postprandial',
    'Creatinina',
    'Urea',
    'ácido érico',
    'Proteína C reactiva',
    'VDRL',
    'HIV',
    'Hepatitis B',
    'Hepatitis C',
    'Otro'
  ];

  const token = localStorage.getItem('token');
  const api = axios.create({
    baseURL: API,
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  useEffect(() => {
    if (pacienteId) {
      cargarOrdenes();
    }
  }, [pacienteId]);

  const cargarOrdenes = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/ordenes-laboratorio/paciente/${pacienteId}`);
      setOrdenes(response.data);
    } catch (error) {
      console.error('Error al cargar Órdenes:', error);
      setError('Error al cargar las Órdenes de laboratorio');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalisisChange = (analisis) => {
    setFormulario(prev => ({
      ...prev,
      tipos_analisis: prev.tipos_analisis.includes(analisis)
        ? prev.tipos_analisis.filter(a => a !== analisis)
        : [...prev.tipos_analisis, analisis]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formulario.tipos_analisis.length === 0) {
      setMensaje('Debe seleccionar al menos un tipo de análisis');
      return;
    }

    try {
      setSubmitting(true);
      setMensaje('');

      const ordenData = {
        paciente_id: parseInt(pacienteId),
        tipos_analisis: formulario.tipos_analisis,
        observaciones_clinicas: formulario.observaciones_clinicas,
        caps_id: getCapsId()
      };

      await api.post('/ordenes-laboratorio', ordenData);
      
      setMensaje('Orden de laboratorio creada exitosamente');
      setFormulario({
        tipos_analisis: [],
        observaciones_clinicas: ''
      });
      setShowForm(false);
      cargarOrdenes();
    } catch (error) {
      console.error('Error al crear orden:', error);
      setMensaje(error.response?.data?.message || 'Error al crear la orden');
    } finally {
      setSubmitting(false);
    }
  };

  const cancelarOrden = async (ordenId) => {
    if (!window.confirm('¿Está seguro de que desea cancelar esta orden?')) {
      return;
    }

    try {
      await api.delete(`/ordenes-laboratorio/${ordenId}`);
      setMensaje('Orden cancelada exitosamente');
      cargarOrdenes();
    } catch (error) {
      console.error('Error al cancelar orden:', error);
      setMensaje('Error al cancelar la orden');
    }
  };

  const getEstadoInfo = (estado) => {
    switch (estado) {
      case 'pendiente':
        return { label: 'Pendiente', icon: '⏳', className: styles.estadoPendiente };
      case 'en_proceso':
        return { label: 'En proceso', icon: '🔬', className: styles.estadoEnProceso };
      case 'completada':
        return { label: 'Completada', icon: '✅', className: styles.estadoCompletada };
      case 'cancelada':
        return { label: 'Cancelada', icon: '❌', className: styles.estadoCancelada };
      default:
        return { label: 'Desconocido', icon: '❓', className: styles.estadoDefault };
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

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingContainer}>
          <div className={styles.loadingSpinner}></div>
          <p>Cargando Órdenes de laboratorio...</p>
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
      {/* Header con estadísticas */}
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <h3 className={styles.title}>
            <span className={styles.titleIcon}>🧪</span>
            Órdenes de Laboratorio
          </h3>
          <p className={styles.subtitle}>
            Gestión de análisis clínicos solicitados para el paciente
          </p>
        </div>
        <div className={styles.stats}>
          <div className={styles.statItem}>
            <span className={styles.statNumber}>{ordenes.length}</span>
            <span className={styles.statLabel}>Total</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statNumber}>
              {ordenes.filter(o => o.estado === 'pendiente').length}
            </span>
            <span className={styles.statLabel}>Pendientes</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statNumber}>
              {ordenes.filter(o => o.estado === 'completada').length}
            </span>
            <span className={styles.statLabel}>Completadas</span>
          </div>
        </div>
      </div>

      {/* Mensajes */}
      {mensaje && (
        <div
          className={`${styles.mensaje} ${
            mensaje.includes('Error') ? styles.mensajeError : styles.mensajeSuccess
          }`}
        >
          {mensaje}
        </div>
      )}

      {/* Botón Nueva Orden */}
      <div className={styles.actionsSection}>
        <button
          onClick={() => setShowForm(true)}
          className={styles.newOrderButton}
          disabled={submitting}
        >
          <span className={styles.buttonIcon}>➕</span>
          Nueva Orden de Laboratorio
        </button>
      </div>

      {/* Formulario Nueva Orden */}
      {showForm && (
        <div className={styles.formSection}>
          <div className={styles.formHeader}>
            <h4>Crear Nueva Orden de Laboratorio</h4>
            <button
              onClick={() => {
                setShowForm(false);
                setFormulario({ tipos_analisis: [], observaciones_clinicas: '' });
                setMensaje('');
              }}
              className={styles.closeButton}
            >
              ✖
            </button>
          </div>

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Tipos de Análisis:</label>
              <div className={styles.analisisGrid}>
                {tiposAnalisisDisponibles.map((analisis) => (
                  <label key={analisis} className={styles.checkboxItem}>
                    <input
                      type="checkbox"
                      checked={formulario.tipos_analisis.includes(analisis)}
                      onChange={() => handleAnalisisChange(analisis)}
                      className={styles.checkbox}
                    />
                    <span className={styles.checkboxLabel}>{analisis}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Observaciones Clínicas:</label>
              <textarea
                value={formulario.observaciones_clinicas}
                onChange={(e) => setFormulario({...formulario, observaciones_clinicas: e.target.value})}
                placeholder="Indicaciones especiales, motivo de la solicitud, etc."
                rows="3"
                className={styles.textarea}
              />
            </div>

            <div className={styles.formActions}>
              <button
                type="submit"
                disabled={submitting || formulario.tipos_analisis.length === 0}
                className={styles.submitButton}
              >
                {submitting ? 'Creando...' : 'Crear Orden'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setFormulario({ tipos_analisis: [], observaciones_clinicas: '' });
                  setMensaje('');
                }}
                className={styles.cancelButton}
                disabled={submitting}
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de Órdenes */}
      <div className={styles.ordenesSection}>
        {ordenes.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>🔬</div>
            <h3>No hay Órdenes de laboratorio</h3>
            <p>Comience creando la primera orden de análisis para este paciente</p>
            <button 
              className={styles.emptyActionButton}
              onClick={() => setShowForm(true)}
            >
              ➕ Crear Primera Orden
            </button>
          </div>
        ) : (
          <div className={styles.ordenesGrid}>
            {ordenes.map(orden => {
              const estadoInfo = getEstadoInfo(orden.estado);
              
              return (
                <div key={orden.id} className={styles.ordenCard}>
                  <div className={styles.ordenHeader}>
                    <div className={styles.ordenDate}>
                      <span className={styles.dateIcon}>📅</span>
                      <div>
                        <span className={styles.dateValue}>
                          {formatDate(orden.fecha_solicitud)}
                        </span>
                        <span className={styles.timeAgo}>
                          {formatTimeAgo(orden.fecha_solicitud)}
                        </span>
                      </div>
                    </div>
                    <div className={styles.ordenInfo}>
                      <div className={`${styles.estadoBadge} ${estadoInfo.className}`}>
                        <span className={styles.estadoIcon}>{estadoInfo.icon}</span>
                        <span className={styles.estadoLabel}>{estadoInfo.label}</span>
                      </div>
                      {orden.caps_nombre && (
                        <div className={styles.capsInfo}>
                          🏘️ {orden.caps_nombre}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className={styles.ordenContent}>
                    <div className={styles.analisisList}>
                      <strong>Análisis solicitados:</strong>
                      <ul>
                        {orden.tipos_analisis.map((analisis, index) => (
                          <li key={index}>{analisis}</li>
                        ))}
                      </ul>
                    </div>
                    
                    {orden.observaciones_clinicas && (
                      <div className={styles.observaciones}>
                        <strong>Observaciones:</strong>
                        <p>{orden.observaciones_clinicas}</p>
                      </div>
                    )}

                    <div className={styles.medicoSolicitante}>
                      <strong>Solicitado por: </strong>
                      <span className={styles.medicoNombre}>
                        {orden.medico_nombre || 'No especificado'}
                      </span>
                    </div>

                    {orden.resultados && (
                      <div className={styles.resultados}>
                        <strong>Resultados:</strong>
                        <p>{orden.resultados}</p>
                      </div>
                    )}
                  </div>

                  <div className={styles.ordenActions}>
                    {orden.estado === 'pendiente' && (
                      <button
                        onClick={() => cancelarOrden(orden.id)}
                        className={styles.cancelOrderButton}
                      >
                        ❌ Cancelar Orden
                      </button>
                    )}
                    {orden.estado === 'completada' && (
                      <span className={styles.completedLabel}>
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
  );
};

export default LaboratoriosPaciente; 
