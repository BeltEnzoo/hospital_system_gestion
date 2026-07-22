import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import SidebarEnfermeriaUTI from '../components/SidebarEnfermeriaUTI';
import styles from './PacientesEnfermeriaUTI.module.css';

const PacientesEnfermeriaUTI = () => {
  const [pacientes, setPacientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pacienteSeleccionado, setPacienteSeleccionado] = useState(null);
  const [mostrarDetalles, setMostrarDetalles] = useState(false);
  const [mostrarSignosVitales, setMostrarSignosVitales] = useState(false);

  useEffect(() => {
    fetchPacientes();
  }, []);

  const fetchPacientes = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      const response = await fetch('/api/ingreso-uti/pacientes-activos', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Error al cargar pacientes');
      }
      
      const data = await response.json();
      setPacientes(data.data || data);
    } catch (err) {
      console.error('Error:', err);
      setError('Error al cargar los pacientes');
    } finally {
      setLoading(false);
    }
  };

  const formatFecha = (fecha) => {
    if (!fecha) return 'N/A';
    return new Date(fecha).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'estable': return '#28a745';
      case 'grave': return '#dc3545';
      case 'critico': return '#6f42c1';
      default: return '#6c757d';
    }
  };

  const handleVerDetalles = (paciente) => {
    setPacienteSeleccionado(paciente);
    setMostrarDetalles(true);
  };

  const handleSignosVitales = (paciente) => {
    setPacienteSeleccionado(paciente);
    setMostrarSignosVitales(true);
  };

  const cerrarModal = () => {
    setMostrarDetalles(false);
    setMostrarSignosVitales(false);
    setPacienteSeleccionado(null);
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <SidebarEnfermeriaUTI />
        <div className={styles.content}>
          <div className={styles.loading}>
            <div className={styles.spinner}></div>
            <p>Cargando pacientes...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <SidebarEnfermeriaUTI />
        <div className={styles.content}>
          <div className={styles.error}>
            <h2>Error</h2>
            <p>{error}</p>
            <button onClick={fetchPacientes} className={styles.retryButton}>
              Reintentar
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <SidebarEnfermeriaUTI />
      <div className={styles.content}>
        <div className={styles.header}>
          <h1>Pacientes UTI</h1>
          <p>Gestión de pacientes en Terapia Intensiva</p>
        </div>

        <div className={styles.stats}>
          <div className={styles.statCard}>
            <h3>Total Pacientes</h3>
            <span className={styles.statNumber}>{pacientes.length}</span>
          </div>
          <div className={styles.statCard}>
            <h3>Camas Ocupadas</h3>
            <span className={styles.statNumber}>{pacientes.length}/4</span>
          </div>
        </div>

        {pacientes.length === 0 ? (
          <div className={styles.emptyState}>
            <h2>No hay pacientes activos</h2>
            <p>No hay pacientes ingresados en UTI en este momento</p>
          </div>
        ) : (
          <div className={styles.pacientesGrid}>
            {pacientes.map((paciente) => (
              <div key={paciente.ingreso_id} className={styles.pacienteCard}>
                <div className={styles.pacienteHeader}>
                  <h3>{paciente.paciente_nombre}</h3>
                  <span 
                    className={styles.estado}
                    style={{ backgroundColor: getEstadoColor(paciente.estado) }}
                  >
                    {paciente.estado?.toUpperCase() || 'N/A'}
                  </span>
                </div>
                
                <div className={styles.pacienteInfo}>
                  <div className={styles.infoRow}>
                    <span className={styles.label}>DNI:</span>
                    <span className={styles.value}>{paciente.paciente_dni}</span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.label}>Cama:</span>
                    <span className={styles.value}>{paciente.numero_cama}</span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.label}>Ingreso:</span>
                    <span className={styles.value}>{formatFecha(paciente.fecha_ingreso)}</span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.label}>Médico:</span>
                    <span className={styles.value}>{paciente.medico_nombre}</span>
                  </div>
                </div>

                <div className={styles.pacienteActions}>
                  <button 
                    className={styles.actionButton}
                    onClick={() => handleVerDetalles(paciente)}
                  >
                    Ver Detalles
                  </button>
                  <button 
                    className={styles.actionButton}
                    onClick={() => handleSignosVitales(paciente)}
                  >
                    Signos Vitales
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Ver Detalles */}
      {mostrarDetalles && pacienteSeleccionado && (
        <div className={styles.modalOverlay} onClick={cerrarModal}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>Detalles del Paciente</h2>
              <button className={styles.closeButton} onClick={cerrarModal}>×</button>
            </div>
            <div className={styles.modalContent}>
              <div className={styles.detalleSection}>
                <h3>Información Personal</h3>
                <div className={styles.detalleGrid}>
                  <div className={styles.detalleItem}>
                    <strong>Nombre:</strong> {pacienteSeleccionado.paciente_nombre}
                  </div>
                  <div className={styles.detalleItem}>
                    <strong>DNI:</strong> {pacienteSeleccionado.paciente_dni}
                  </div>
                  <div className={styles.detalleItem}>
                    <strong>Cama:</strong> {pacienteSeleccionado.numero_cama}
                  </div>
                  <div className={styles.detalleItem}>
                    <strong>Médico:</strong> {pacienteSeleccionado.medico_nombre}
                  </div>
                  <div className={styles.detalleItem}>
                    <strong>Ingreso:</strong> {formatFecha(pacienteSeleccionado.fecha_ingreso)}
                  </div>
                  <div className={styles.detalleItem}>
                    <strong>Estado:</strong> {pacienteSeleccionado.estado}
                  </div>
                </div>
              </div>
              
              <div className={styles.detalleSection}>
                <h3>Información Médica</h3>
                <div className={styles.detalleGrid}>
                  <div className={styles.detalleItem}>
                    <strong>Diagnóstico:</strong> {pacienteSeleccionado.diagnostico_principal || 'No especificado'}
                  </div>
                  <div className={styles.detalleItem}>
                    <strong>Prioridad:</strong> {pacienteSeleccionado.prioridad || 'No especificada'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Signos Vitales */}
      {mostrarSignosVitales && pacienteSeleccionado && (
        <div className={styles.modalOverlay} onClick={cerrarModal}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>Signos Vitales - {pacienteSeleccionado.paciente_nombre}</h2>
              <button className={styles.closeButton} onClick={cerrarModal}>×</button>
            </div>
            <div className={styles.modalContent}>
              <div className={styles.signosVitalesGrid}>
                <div className={styles.signoVital}>
                  <div className={styles.signoLabel}>Presión Arterial</div>
                  <div className={styles.signoValor}>
                    {pacienteSeleccionado.presion_sistolica && pacienteSeleccionado.presion_diastolica 
                      ? `${pacienteSeleccionado.presion_sistolica}/${pacienteSeleccionado.presion_diastolica} mmHg`
                      : 'No registrada'
                    }
                  </div>
                </div>
                <div className={styles.signoVital}>
                  <div className={styles.signoLabel}>Frecuencia Cardíaca</div>
                  <div className={styles.signoValor}>
                    {pacienteSeleccionado.frecuencia_cardiaca 
                      ? `${pacienteSeleccionado.frecuencia_cardiaca} lpm`
                      : 'No registrada'
                    }
                  </div>
                </div>
                <div className={styles.signoVital}>
                  <div className={styles.signoLabel}>Temperatura</div>
                  <div className={styles.signoValor}>
                    {pacienteSeleccionado.temperatura 
                      ? `${pacienteSeleccionado.temperatura}°C`
                      : 'No registrada'
                    }
                  </div>
                </div>
                <div className={styles.signoVital}>
                  <div className={styles.signoLabel}>Saturación de Oxígeno</div>
                  <div className={styles.signoValor}>
                    {pacienteSeleccionado.saturacion_oxigeno 
                      ? `${pacienteSeleccionado.saturacion_oxigeno}%`
                      : 'No registrada'
                    }
                  </div>
                </div>
              </div>
              
              {pacienteSeleccionado.tiene_alerta && (
                <div className={styles.alerta}>
                  <strong>⚠️ Alerta:</strong> {pacienteSeleccionado.tipo_alerta}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PacientesEnfermeriaUTI;
