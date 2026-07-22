import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useContextoTrabajo } from '../hooks/useContextoTrabajo';
import styles from '../styles/pacienteClinicoTab.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const ConsultasMedicasPaciente = ({ pacienteId }) => {
  const location = useLocation();
  const { getCapsId, isCapsMode, getCapsNombre } = useContextoTrabajo();
  const [consultas, setConsultas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ motivo_consulta: '', diagnostico: '', indicaciones: '' });
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [posting, setPosting] = useState(false);
  const [profesional, setProfesional] = useState(null);
  const [showForm, setShowForm] = useState(false);

  // Detectar automáticamente si es médico de guardia basado en la URL
  const isMedicoGuardia = location.pathname.includes('/medico-guardia/');

  // Obtener usuario_interno_id del médico logueado
  const usuario_interno_id = localStorage.getItem('id');

  useEffect(() => {
    // Buscar profesional_id y especialidad_id del médico logueado
    const fetchProfesional = async () => {
      if (!usuario_interno_id) return;
      try {
        const token = localStorage.getItem('token');
        
        // Si está en modo CAPS, buscar en profesionales_caps
        if (isCapsMode()) {
          const res = await fetch(`${API}/profesionales-caps?usuario_interno_id=${usuario_interno_id}&caps_id=${getCapsId()}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const data = await res.json();
          if (res.ok && data.length > 0) {
            setProfesional(data[0]);
          } else {
            setProfesional(null);
          }
        } else {
          // Modo Hospital, buscar en profesionales
          const res = await fetch(`${API}/profesionales?usuario_interno_id=${usuario_interno_id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const data = await res.json();
          if (res.ok && data.length > 0) {
            setProfesional(data[0]);
          } else {
            setProfesional(null);
          }
        }
      } catch {
        setProfesional(null);
      }
    };
    fetchProfesional();
  }, [usuario_interno_id, isCapsMode, getCapsId]);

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
        if (res.ok) setConsultas(data);
        else setError(data.message || 'Error al cargar consultas');
      } catch (err) {
        setError('Error de conexión');
      } finally {
        setLoading(false);
      }
    };
    if (pacienteId) fetchConsultas();
  }, [pacienteId]);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    if (!form.motivo_consulta.trim()) {
      setFormError('El motivo de consulta es obligatorio');
      return;
    }
    if (!profesional || !profesional.id || !profesional.especialidad_id) {
      setFormError('No se pudo identificar al profesional.');
      return;
    }
    setPosting(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/consultas-medicas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          paciente_id: pacienteId,
          profesional_id: profesional.id,
          especialidad_id: profesional.especialidad_id,
          motivo_consulta: form.motivo_consulta,
          diagnostico: form.diagnostico,
          indicaciones: form.indicaciones,
          caps_id: getCapsId()
        })
      });
      const data = await res.json();
      if (res.ok) {
        setFormSuccess('Consulta agregada correctamente');
        setForm({ motivo_consulta: '', diagnostico: '', indicaciones: '' });
        setConsultas([data, ...consultas]);
        setShowForm(false);
        // Limpiar mensaje de Éxito después de 3 segundos
        setTimeout(() => setFormSuccess(''), 3000);
      } else {
        setFormError(data.message || 'Error al guardar');
      }
    } catch (err) {
      setFormError('Error de conexión');
    } finally {
      setPosting(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Fecha no especificada';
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
          <p>Cargando consultas médicas...</p>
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
            <span className={styles.titleIcon}>👨‍⚕️</span>
            Consultas Médicas
          </h3>
          <p className={styles.subtitle}>
            Historial de consultas y diagnósticos del paciente
          </p>
        </div>
        {!isMedicoGuardia && (
          <button 
            className={styles.addButton}
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? '✕ Cancelar' : '➕ Nueva Consulta'}
          </button>
        )}
      </div>

      {/* Formulario de nueva consulta - Solo visible para médicos regulares */}
      {showForm && !isMedicoGuardia && (
        <div className={styles.formContainer}>
          <div className={styles.formHeader}>
            <h4>📝 Nueva Consulta Médica</h4>
            <p>Complete los datos de la consulta</p>
          </div>
          
          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label htmlFor="motivo_consulta">Motivo de Consulta *</label>
                <textarea
                  id="motivo_consulta"
                  name="motivo_consulta"
                  value={form.motivo_consulta}
                  onChange={handleChange}
                  placeholder="Describa el motivo de la consulta..."
                  required
                  className={styles.textarea}
                  rows={3}
                />
              </div>
              
              <div className={styles.formGroup}>
                <label htmlFor="diagnostico">Diagnóstico</label>
                <textarea
                  id="diagnostico"
                  name="diagnostico"
                  value={form.diagnostico}
                  onChange={handleChange}
                  placeholder="Diagnóstico realizado..."
                  className={styles.textarea}
                  rows={3}
                />
              </div>
              
              <div className={styles.formGroup}>
                <label htmlFor="indicaciones">Indicaciones Médicas</label>
                <textarea
                  id="indicaciones"
                  name="indicaciones"
                  value={form.indicaciones}
                  onChange={handleChange}
                  placeholder="Indicaciones y tratamiento..."
                  className={styles.textarea}
                  rows={3}
                />
              </div>
            </div>
            
            <div className={styles.formActions}>
              <button 
                type="button" 
                className={styles.cancelButton}
                onClick={() => setShowForm(false)}
                disabled={posting}
              >
                Cancelar
              </button>
              <button 
                type="submit" 
                className={styles.submitButton} 
                disabled={posting}
              >
                {posting ? (
                  <>
                    <div className={styles.buttonSpinner}></div>
                    Guardando...
                  </>
                ) : (
                  '💾 Guardar Consulta'
                )}
              </button>
            </div>
            
            {formError && (
              <div className={styles.errorMessage}>
                <span className={styles.errorIcon}>⚠️</span>
                {formError}
              </div>
            )}
            
            {formSuccess && (
              <div className={styles.successMessage}>
                <span className={styles.successIcon}>✅</span>
                {formSuccess}
              </div>
            )}
          </form>
        </div>
      )}

      {/* Lista de consultas */}
      <div className={styles.consultasSection}>
        <div className={styles.sectionHeader}>
          <h4>📋 Historial de Consultas ({consultas.length})</h4>
        </div>
        
        {consultas.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>📝</div>
            <h3>No hay consultas registradas</h3>
            <p>Comience agregando la primera consulta médica</p>
            <button 
              className={styles.emptyActionButton}
              onClick={() => setShowForm(true)}
            >
              ➕ Agregar Primera Consulta
            </button>
          </div>
        ) : (
          <div className={styles.consultasGrid}>
            {consultas.map(consulta => (
              <div key={consulta.id} className={styles.consultaCard}>
                <div className={styles.consultaHeader}>
                  <div className={styles.consultaDate}>
                    <span className={styles.dateIcon}>📅</span>
                    <div>
                      <span className={styles.dateValue}>{formatDate(consulta.fecha)}</span>
                      <span className={styles.timeAgo}>{formatTimeAgo(consulta.fecha)}</span>
                    </div>
                  </div>
                  <div className={styles.consultaProfesional}>
                    <span className={styles.profesionalIcon}>👨‍⚕️</span>
                    <div>
                      <span className={styles.profesionalName}>
                        {consulta.profesional_nombre || 'No especificado'}
                      </span>
                      <span className={styles.especialidad}>
                        {consulta.especialidad_nombre || 'No especificada'}
                      </span>
                      {consulta.caps_nombre && (
                        <span className={styles.capsInfo}>
                          🏘️ {consulta.caps_nombre}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className={styles.consultaContent}>
                  <div className={styles.consultaSection}>
                    <h5 className={styles.sectionTitle}>
                      <span className={styles.sectionIcon}>🔍</span>
                      Motivo de Consulta
                    </h5>
                    <p className={styles.sectionContent}>
                      {consulta.motivo_consulta || 'No especificado'}
                    </p>
                  </div>
                  
                  {consulta.diagnostico && (
                    <div className={styles.consultaSection}>
                      <h5 className={styles.sectionTitle}>
                        <span className={styles.sectionIcon}>🏥</span>
                        Diagnóstico
                      </h5>
                      <p className={styles.sectionContent}>
                        {consulta.diagnostico}
                      </p>
                    </div>
                  )}
                  
                  {consulta.indicaciones && (
                    <div className={styles.consultaSection}>
                      <h5 className={styles.sectionTitle}>
                        <span className={styles.sectionIcon}>💊</span>
                        Indicaciones
                      </h5>
                      <p className={styles.sectionContent}>
                        {consulta.indicaciones}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ConsultasMedicasPaciente; 
