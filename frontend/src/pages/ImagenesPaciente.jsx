import React, { useState, useEffect } from 'react';
import { useContextoTrabajo } from '../hooks/useContextoTrabajo';
import styles from '../styles/pacienteClinicoTab.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const ImagenesPaciente = ({ pacienteId }) => {
  const { getCapsId } = useContextoTrabajo();
  const [ordenes, setOrdenes] = useState([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [usuarioActual, setUsuarioActual] = useState(null);

  const [formulario, setFormulario] = useState({
    tipo_estudio: '',
    observaciones_clinicas: ''
  });

  useEffect(() => {
    if (pacienteId) {
      cargarUsuarioActual();
      cargarOrdenes();
    }
  }, [pacienteId]);

  const cargarUsuarioActual = () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUsuarioActual({
          id: payload.id,
          nombre_completo: payload.nombre_completo,
          rol: payload.rol
        });
      }
    } catch (err) {
      console.error('Error al decodificar token:', err);
    }
  };

  const cargarOrdenes = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/ordenes-imagenes/medico/paciente/${pacienteId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setOrdenes(data);
      } else {
        setError('Error al cargar órdenes');
      }
    } catch (err) {
      console.error('Error:', err);
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const crearOrden = async (e) => {
    e.preventDefault();

    if (!formulario.tipo_estudio) {
      alert('Por favor seleccione un tipo de estudio');
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      const response = await fetch(`${API}/ordenes-imagenes/medico`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          paciente_id: pacienteId,
          tipo_estudio: formulario.tipo_estudio,
          observaciones_clinicas: formulario.observaciones_clinicas,
          caps_id: getCapsId()
        })
      });

      if (response.ok) {
        alert('Orden creada exitosamente');
        setFormulario({ tipo_estudio: '', observaciones_clinicas: '' });
        setMostrarFormulario(false);
        cargarOrdenes();
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Error al crear orden');
      }
    } catch (err) {
      console.error('Error:', err);
      alert('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const cancelarOrden = async (ordenId) => {
    if (!confirm('¿Está seguro de que desea cancelar esta orden?')) {
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      const response = await fetch(`${API}/ordenes-imagenes/imagenes/${ordenId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.ok) {
        alert('Orden cancelada exitosamente');
        cargarOrdenes();
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Error al cancelar orden');
      }
    } catch (err) {
      console.error('Error:', err);
      alert('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (fecha) => {
    if (!fecha) return 'No especificada';
    try {
      return new Date(fecha).toLocaleDateString('es-AR', {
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

  const getEstadoClass = (estado) => {
    switch (estado) {
      case 'pendiente':
        return styles.estadoPendiente;
      case 'en_proceso':
        return styles.estadoEnProceso;
      case 'completada':
        return styles.estadoCompletada;
      case 'cancelada':
        return styles.estadoCancelada;
      default:
        return styles.estadoDefault;
    }
  };

  const getEstadoLabel = (estado) => {
    const labels = {
      pendiente: 'Pendiente',
      en_proceso: 'En proceso',
      completada: 'Completada',
      cancelada: 'Cancelada'
    };
    return labels[estado] || estado;
  };

  const getTipoEstudioIcon = (tipo) => {
    switch (tipo) {
      case 'tomografia':
        return '🖥️';
      case 'mamografia':
        return '📷';
      case 'ecografia':
        return '🔍';
      case 'radiografia':
        return '📋';
      case 'endoscopia':
        return '🔬';
      default:
        return '🏥';
    }
  };

  const getTipoEstudioNombre = (tipo) => {
    switch (tipo) {
      case 'tomografia':
        return 'Tomografía';
      case 'mamografia':
        return 'Mamografía';
      case 'ecografia':
        return 'Ecografía';
      case 'radiografia':
        return 'Radiografía';
      case 'endoscopia':
        return 'Endoscopía';
      default:
        return tipo;
    }
  };

  const pendientes = ordenes.filter((o) => o.estado === 'pendiente').length;
  const completadas = ordenes.filter((o) => o.estado === 'completada').length;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <h3 className={styles.title}>
            <span className={styles.titleIcon}>🖼️</span>
            Imágenes Médicas
          </h3>
          <p className={styles.subtitle}>Registro de estudios de imágenes del paciente</p>
        </div>
        <div className={styles.stats}>
          <div className={styles.statItem}>
            <span className={styles.statNumber}>{ordenes.length}</span>
            <span className={styles.statLabel}>Total</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statNumber}>{pendientes}</span>
            <span className={styles.statLabel}>Pendientes</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statNumber}>{completadas}</span>
            <span className={styles.statLabel}>Completadas</span>
          </div>
        </div>
        <button
          type="button"
          className={styles.newOrderButton}
          onClick={() => setMostrarFormulario(!mostrarFormulario)}
        >
          {mostrarFormulario ? '✕ Cancelar' : '➕ Nueva Orden'}
        </button>
      </div>

      {mostrarFormulario && (
        <div className={styles.formContainer}>
          <div className={styles.formHeader}>
            <h4>📋 Crear Nueva Orden de Imágenes</h4>
            <p>Seleccione el tipo de estudio y las observaciones clínicas</p>
          </div>
          <form onSubmit={crearOrden} className={styles.form}>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label className={styles.label} htmlFor="tipo_estudio">
                  Tipo de estudio *
                </label>
                <select
                  id="tipo_estudio"
                  value={formulario.tipo_estudio}
                  onChange={(e) =>
                    setFormulario({ ...formulario, tipo_estudio: e.target.value })
                  }
                  className={styles.select}
                  required
                >
                  <option value="">Seleccionar tipo de estudio...</option>
                  <option value="tomografia">Tomografía</option>
                  <option value="mamografia">Mamografía</option>
                  <option value="ecografia">Ecografía</option>
                  <option value="radiografia">Radiografía</option>
                  <option value="endoscopia">Endoscopía</option>
                </select>
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label} htmlFor="observaciones_clinicas">
                  Observaciones clínicas
                </label>
                <textarea
                  id="observaciones_clinicas"
                  value={formulario.observaciones_clinicas}
                  onChange={(e) =>
                    setFormulario({
                      ...formulario,
                      observaciones_clinicas: e.target.value
                    })
                  }
                  rows={4}
                  className={styles.textarea}
                  placeholder="Describa las observaciones clínicas y motivo del estudio..."
                />
              </div>
            </div>
            <div className={styles.formActions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => setMostrarFormulario(false)}
              >
                Cancelar
              </button>
              <button type="submit" className={styles.submitButton} disabled={loading}>
                {loading ? 'Creando...' : '💾 Crear Orden'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className={styles.ordenesSection}>
        <div className={styles.sectionHeader}>
          <h4>📋 Historial de Órdenes ({ordenes.length})</h4>
        </div>

        {loading && ordenes.length === 0 ? (
          <div className={styles.loadingContainer}>
            <div className={styles.loadingSpinner} />
            <p>Cargando órdenes...</p>
          </div>
        ) : error ? (
          <div className={styles.errorContainer}>
            <span className={styles.errorIcon}>⚠️</span>
            <p>{error}</p>
          </div>
        ) : ordenes.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>📋</div>
            <h3>No hay órdenes de imágenes</h3>
            <p>Las órdenes que cree aparecerán aquí</p>
            <button
              type="button"
              className={styles.emptyActionButton}
              onClick={() => setMostrarFormulario(true)}
            >
              ➕ Crear Primera Orden
            </button>
          </div>
        ) : (
          <div className={styles.ordenesGrid}>
            {ordenes.map((orden) => (
              <div key={orden.id} className={styles.ordenCard}>
                <div className={styles.ordenHeader}>
                  <div className={styles.ordenDate}>
                    <span className={styles.dateIcon}>📅</span>
                    <div>
                      <span className={styles.dateValue}>
                        {formatDate(orden.created_at)}
                      </span>
                      <span className={styles.timeAgo}>
                        {formatTimeAgo(orden.created_at)}
                      </span>
                    </div>
                  </div>
                  <div className={styles.ordenInfo}>
                    <span className={styles.ordenTipo}>
                      {getTipoEstudioIcon(orden.tipo_estudio)}{' '}
                      {getTipoEstudioNombre(orden.tipo_estudio)}
                    </span>
                    <div
                      className={`${styles.estadoBadge} ${getEstadoClass(orden.estado)}`}
                    >
                      <span className={styles.estadoLabel}>
                        {getEstadoLabel(orden.estado)}
                      </span>
                    </div>
                    {orden.caps_nombre && (
                      <span className={styles.capsInfo}>🏘️ {orden.caps_nombre}</span>
                    )}
                  </div>
                </div>

                <div className={styles.ordenContent}>
                  {orden.observaciones_clinicas && (
                    <div className={styles.ordenSection}>
                      <h5 className={styles.sectionTitle}>
                        <span className={styles.sectionIcon}>📝</span>
                        Observaciones clínicas
                      </h5>
                      <p className={styles.sectionContent}>
                        {orden.observaciones_clinicas}
                      </p>
                    </div>
                  )}

                  <div className={styles.medicoSolicitante}>
                    <strong>Solicitado por: </strong>
                    <span className={styles.medicoNombre}>
                      {orden.medico_nombre || 'No especificado'}
                    </span>
                  </div>

                  {orden.resultado_imagen && (
                    <div className={styles.resultados}>
                      <strong>Resultado: </strong>
                      <a
                        href={orden.resultado_imagen}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.viewLink}
                      >
                        🔗 Ver imagen
                      </a>
                      <span className={styles.resultadoBadge}>✅ Disponible</span>
                    </div>
                  )}
                </div>

                {orden.estado === 'pendiente' &&
                  usuarioActual &&
                  orden.medico_id === usuarioActual.id && (
                    <div className={styles.ordenActions}>
                      <button
                        type="button"
                        onClick={() => cancelarOrden(orden.id)}
                        disabled={loading}
                        className={styles.cancelOrderButton}
                      >
                        ❌ Cancelar Orden
                      </button>
                    </div>
                  )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ImagenesPaciente;
