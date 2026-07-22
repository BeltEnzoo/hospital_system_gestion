import React, { useEffect, useState } from 'react';
import styles from '../styles/pacienteClinicoTab.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const AlergiasPaciente = ({ pacienteId }) => {
  const [alergias, setAlergias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ descripcion: '' });
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [posting, setPosting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const usuario_interno_id = localStorage.getItem('id');

  useEffect(() => {
    const fetchAlergias = async () => {
      setLoading(true);
      setError('');
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API}/alergias?paciente_id=${pacienteId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        console.log('Datos alergias recibidos:', data); // DEBUG
        if (res.ok) setAlergias(data);
        else setError(data.message || 'Error al cargar alergias');
      } catch (err) {
        setError('Error de conexión');
      } finally {
        setLoading(false);
      }
    };
    if (pacienteId) fetchAlergias();
  }, [pacienteId]);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    if (!form.descripcion.trim()) {
      setFormError('La descripción de la alergia es obligatoria');
      return;
    }
    if (!usuario_interno_id) {
      setFormError('No se pudo identificar al usuario cargador.');
      return;
    }
    setPosting(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/alergias`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          paciente_id: pacienteId,
          descripcion: form.descripcion,
          usuario_interno_id
        })
      });
      const data = await res.json();
      if (res.ok) {
        setFormSuccess('Alergia agregada correctamente');
        setForm({ descripcion: '' });
        setAlergias([data, ...alergias]);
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

  const getAlergiaIcon = (descripcion) => {
    const desc = descripcion.toLowerCase();
    if (desc.includes('penicilina') || desc.includes('antibiótico') || desc.includes('antibiotico')) return '💊';
    if (desc.includes('polen') || desc.includes('polvo') || desc.includes('ácaros') || desc.includes('acaros')) return '🌸';
    if (desc.includes('lácteos') || desc.includes('lacteos') || desc.includes('leche')) return '🥛';
    if (desc.includes('frutos secos') || desc.includes('maní') || desc.includes('mani')) return '🥜';
    if (desc.includes('mariscos') || desc.includes('pescado')) return '🦐';
    if (desc.includes('huevo') || desc.includes('huevos')) return '🥚';
    if (desc.includes('gluten') || desc.includes('trigo')) return '🌾';
    return '⚠️';
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingContainer}>
          <div className={styles.loadingSpinner}></div>
          <p>Cargando alergias...</p>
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
            <span className={styles.titleIcon}>⚠️</span>
            Alergias del Paciente
          </h3>
          <p className={styles.subtitle}>
            Información importante sobre alergias y sensibilidades
          </p>
        </div>
        <button 
          className={styles.addButton}
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '✕ Cancelar' : '➕ Nueva Alergia'}
        </button>
      </div>

      {/* Formulario de nueva alergia */}
      {showForm && (
        <div className={styles.formContainer}>
          <div className={styles.formHeader}>
            <h4>⚠️ Nueva Alergia</h4>
            <p>Registre una nueva alergia o sensibilidad del paciente</p>
          </div>
          
          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.formGroup}>
              <label htmlFor="descripcion">Descripción de la Alergia *</label>
              <textarea
                id="descripcion"
                name="descripcion"
                value={form.descripcion}
                onChange={handleChange}
                placeholder="Describa la alergia (ej: Penicilina, polen, frutos secos, etc.)"
                required
                className={styles.textarea}
                rows={4}
              />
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
                  '💾 Guardar Alergia'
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

      {/* Lista de alergias */}
      <div className={styles.alergiasSection}>
        <div className={styles.sectionHeader}>
          <h4>📋 Historial de Alergias ({alergias.length})</h4>
        </div>
        
        {alergias.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>⚠️</div>
            <h3>No hay alergias registradas</h3>
            <p>Comience agregando la primera alergia del paciente</p>
            <button 
              className={styles.emptyActionButton}
              onClick={() => setShowForm(true)}
            >
              ➕ Agregar Primera Alergia
            </button>
          </div>
        ) : (
          <div className={styles.alergiasGrid}>
            {alergias.map(alergia => (
              <div key={alergia.id} className={styles.alergiaCard}>
                <div className={styles.alergiaHeader}>
                  <div className={styles.alergiaIcon}>
                    {getAlergiaIcon(alergia.descripcion)}
                  </div>
                  <div className={styles.alergiaDate}>
                    <span className={styles.dateValue}>
                      {formatDate(alergia.fecha_registro)}
                    </span>
                    <span className={styles.timeAgo}>
                      {formatTimeAgo(alergia.fecha_registro)}
                    </span>
                  </div>
                </div>
                
                <div className={styles.alergiaContent}>
                  <div className={styles.alergiaSection}>
                    <h5 className={styles.sectionTitle}>
                      <span className={styles.sectionIcon}>⚠️</span>
                      Descripción
                    </h5>
                    <p className={styles.sectionContent}>
                      {alergia.descripcion}
                    </p>
                  </div>
                  
                  <div className={styles.alergiaDetails}>
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>Registrado por:</span>
                      <span className={styles.detailValue}>
                        {alergia.cargado_por || 'No especificado'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AlergiasPaciente; 
