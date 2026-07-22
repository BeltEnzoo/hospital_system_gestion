import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import styles from '../styles/pacienteClinicoTab.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const ConsultasMedicasPacienteUTI = ({ pacienteId }) => {
  const location = useLocation();
  const [consultas, setConsultas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchConsultas = async () => {
      setLoading(true);
      setError('');
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API}/consultas-medicas?paciente_id=${pacienteId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        
        if (res.ok) {
          setConsultas(data);
        } else {
          setError(data.error || 'Error al cargar consultas');
        }
      } catch (err) {
        setError('Error de conexión');
      } finally {
        setLoading(false);
      }
    };

    if (pacienteId) {
      fetchConsultas();
    }
  }, [pacienteId]);

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.loadingSpinner}></div>
        <p>Cargando consultas...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.errorContainer}>
        <p>❌ {error}</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.titleSection}>
          <h2>👨‍⚕️ Consultas Médicas</h2>
          <p>Historial de consultas y diagnósticos del paciente</p>
        </div>
        <div className={styles.headerActions}>
          <div className={styles.restrictedMessage}>
            <span className={styles.restrictedIcon}>🔒</span>
            <span>Acceso restringido para Médico UTI</span>
          </div>
        </div>
      </div>

      <div className={styles.consultasSection}>
        <h3>📄 Historial de Consultas ({consultas.length})</h3>
        
        {consultas.length > 0 ? (
          <div className={styles.consultasGrid}>
            {consultas.map((consulta) => (
              <div key={consulta.id} className={styles.consultaCard}>
                <div className={styles.consultaHeader}>
                  <div className={styles.consultaFecha}>
                    <span className={styles.fechaIcon}>🗓️</span>
                    <span>{new Date(consulta.fecha_consulta).toLocaleString('es-AR')}</span>
                    <span className={styles.tiempoTranscurrido}>
                      {new Date(consulta.fecha_consulta).toLocaleDateString('es-AR')}
                    </span>
                  </div>
                  <div className={styles.consultaProfesional}>
                    <span className={styles.profesionalIcon}>👨‍⚕️</span>
                    <span>{consulta.profesional_nombre}</span>
                    <span className={styles.especialidad}>({consulta.especialidad_nombre})</span>
                  </div>
                </div>
                
                <div className={styles.consultaDetalles}>
                  <div className={styles.detalleItem}>
                    <span className={styles.detalleIcon}>🔍</span>
                    <span className={styles.detalleLabel}>Motivo de Consulta:</span>
                    <span>{consulta.motivo_consulta}</span>
                  </div>
                  
                  <div className={styles.detalleItem}>
                    <span className={styles.detalleIcon}>📝</span>
                    <span className={styles.detalleLabel}>Diagnóstico:</span>
                    <span>{consulta.diagnostico}</span>
                  </div>
                  
                  <div className={styles.detalleItem}>
                    <span className={styles.detalleIcon}>💊</span>
                    <span className={styles.detalleLabel}>Indicaciones:</span>
                    <span>{consulta.indicaciones}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.noConsultas}>
            <div className={styles.noConsultasIcon}>📋</div>
            <h3>No hay consultas registradas</h3>
            <p>Este paciente no tiene consultas médicas registradas</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConsultasMedicasPacienteUTI;




