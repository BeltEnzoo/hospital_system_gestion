import React, { useEffect, useState } from 'react';
import { useContextoTrabajo } from '../hooks/useContextoTrabajo';
import styles from '../styles/pacienteClinicoTab.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const ECGPaciente = ({ pacienteId }) => {
  const { getCapsId, isCapsMode, getCapsNombre } = useContextoTrabajo();
  const [ecgs, setEcgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ fecha: '', archivo: null, observaciones: '' });
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [posting, setPosting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const usuario_interno_id = localStorage.getItem('id');

  useEffect(() => {
    const fetchEcgs = async () => {
      setLoading(true);
      setError('');
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API}/ecg?paciente_id=${pacienteId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
                 const data = await res.json();
         console.log('Datos ECG recibidos:', data); // DEBUG
         if (res.ok) setEcgs(data);
        else setError(data.message || 'Error al cargar ECGs');
      } catch (err) {
        setError('Error de conexión');
      } finally {
        setLoading(false);
      }
    };
    if (pacienteId) fetchEcgs();
  }, [pacienteId]);

  const handleChange = e => {
    const { name, value, files } = e.target;
    if (name === 'archivo') {
      setForm({ ...form, archivo: files[0] });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    if (!form.fecha || !form.archivo) {
      setFormError('Debe completar la fecha y seleccionar un archivo.');
      return;
    }
    if (!usuario_interno_id) {
      setFormError('No se pudo identificar al usuario cargador.');
      return;
    }
    setPosting(true);
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('paciente_id', pacienteId);
      formData.append('fecha', form.fecha);
      formData.append('archivo', form.archivo);
      formData.append('observaciones', form.observaciones);
      formData.append('usuario_interno_id', usuario_interno_id);
      formData.append('caps_id', getCapsId() || '');
      const res = await fetch(`${API}/ecg`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (res.ok) {
        setFormSuccess('ECG cargado correctamente');
        setForm({ fecha: '', archivo: null, observaciones: '' });
        setEcgs([data, ...ecgs]);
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

  const getFileIcon = (filename) => {
    if (!filename) return '📄';
    const ext = filename.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'pdf': return '📄';
      case 'jpg':
      case 'jpeg': return '🖼️';
      case 'png': return '🖼️';
      default: return '📄';
    }
  };

  const getFileType = (filename) => {
    if (!filename) return 'Archivo';
    const ext = filename.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'pdf': return 'PDF';
      case 'jpg':
      case 'jpeg': return 'Imagen JPG';
      case 'png': return 'Imagen PNG';
      default: return 'Archivo';
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingContainer}>
          <div className={styles.loadingSpinner}></div>
          <p>Cargando electrocardiogramas...</p>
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
            <span className={styles.titleIcon}>💓</span>
            Electrocardiogramas
          </h3>
          <p className={styles.subtitle}>
            Registro de estudios cardiológicos del paciente
          </p>
        </div>
        <button 
          className={styles.addButton}
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '✕ Cancelar' : '➕ Nuevo ECG'}
        </button>
      </div>

      {/* Formulario de nuevo ECG */}
      {showForm && (
        <div className={styles.formContainer}>
          <div className={styles.formHeader}>
            <h4>💓 Nuevo Electrocardiograma</h4>
            <p>Subir un nuevo estudio cardiológico</p>
          </div>
          
          <form className={styles.form} onSubmit={handleSubmit} encType="multipart/form-data">
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label htmlFor="fecha">Fecha del Estudio *</label>
                <input
                  id="fecha"
                  type="date"
                  name="fecha"
                  value={form.fecha}
                  onChange={handleChange}
                  required
                  className={styles.input}
                />
              </div>
              
              <div className={styles.formGroup}>
                <label htmlFor="archivo">Archivo del ECG *</label>
                <div className={styles.fileInputContainer}>
                  <input
                    id="archivo"
                    type="file"
                    name="archivo"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleChange}
                    required
                    className={styles.fileInput}
                  />
                  <div className={styles.fileInputDisplay}>
                    <span className={styles.fileIcon}>📁</span>
                    <span className={styles.fileText}>
                      {form.archivo ? form.archivo.name : 'Seleccionar archivo...'}
                    </span>
                  </div>
                </div>
                <small className={styles.fileHelp}>
                  Formatos permitidos: PDF, JPG, JPEG, PNG
                </small>
              </div>
            </div>
            
            <div className={styles.formGroup}>
              <label htmlFor="observaciones">Observaciones Clínicas</label>
              <textarea
                id="observaciones"
                name="observaciones"
                value={form.observaciones}
                onChange={handleChange}
                placeholder="Observaciones clínicas o técnicas del estudio..."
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
                    Subiendo...
                  </>
                ) : (
                  '💾 Subir ECG'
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

      {/* Lista de ECGs */}
      <div className={styles.ecgsSection}>
        <div className={styles.sectionHeader}>
          <h4>📋 Historial de ECGs ({ecgs.length})</h4>
        </div>
        
        {ecgs.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>💓</div>
            <h3>No hay ECGs registrados</h3>
            <p>Comience agregando el primer electrocardiograma del paciente</p>
            <button 
              className={styles.emptyActionButton}
              onClick={() => setShowForm(true)}
            >
              ➕ Agregar Primer ECG
            </button>
          </div>
        ) : (
          <div className={styles.ecgsGrid}>
            {ecgs.map(ecg => (
              <div key={ecg.id} className={styles.ecgCard}>
                <div className={styles.ecgHeader}>
                  <div className={styles.ecgDate}>
                    <span className={styles.dateIcon}>📅</span>
                    <div>
                      <span className={styles.dateValue}>
                        {formatDate(ecg.fecha)}
                      </span>
                      <span className={styles.timeAgo}>
                        {formatTimeAgo(ecg.fecha)}
                      </span>
                    </div>
                  </div>
                  <div className={styles.ecgInfo}>
                    <div className={styles.ecgFile}>
                      <span className={styles.fileTypeIcon}>
                        {getFileIcon(ecg.archivo)}
                      </span>
                      <span className={styles.fileType}>
                        {getFileType(ecg.archivo)}
                      </span>
                    </div>
                    {ecg.caps_nombre && (
                      <div className={styles.capsInfo}>
                        🏘️ {ecg.caps_nombre}
                      </div>
                    )}
                  </div>
                </div>
                
                <div className={styles.ecgContent}>
                  {ecg.observaciones && (
                    <div className={styles.ecgSection}>
                      <h5 className={styles.sectionTitle}>
                        <span className={styles.sectionIcon}>📝</span>
                        Observaciones
                      </h5>
                      <p className={styles.sectionContent}>
                        {ecg.observaciones}
                      </p>
                    </div>
                  )}
                  
                  <div className={styles.ecgDetails}>
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>Archivo:</span>
                      <span className={styles.detailValue}>
                        {ecg.archivo}
                      </span>
                    </div>
                    
                                         <div className={styles.detailItem}>
                       <span className={styles.detailLabel}>Subido por:</span>
                       <span className={styles.detailValue}>
                         {ecg.profesional_nombre ? (
                           <>
                             <strong>{ecg.profesional_nombre}</strong>
                             {ecg.profesional_usuario && (
                               <span className={styles.profesionalUsuario}>
                                 {' '}({ecg.profesional_usuario})
                               </span>
                             )}
                           </>
                         ) : (
                           `Usuario ID: ${ecg.usuario_interno_id || 'No especificado'}`
                         )}
                       </span>
                     </div>
                  </div>
                </div>
                
                <div className={styles.ecgActions}>
                  <a 
                    href={`http://localhost:4000/ecg/paciente_${pacienteId}/${ecg.archivo}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.viewButton}
                  >
                    <span className={styles.buttonIcon}>👁️</span>
                    Ver ECG
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ECGPaciente; 
