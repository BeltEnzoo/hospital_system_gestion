import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import SidebarMaternidad from '../components/SidebarMaternidad';
import styles from './RegistrarParto.module.css';

const DarAltaPediatrica = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [internacion, setInternacion] = useState(null);
  const [loadingInternacion, setLoadingInternacion] = useState(true);

  const [formData, setFormData] = useState({
    fecha_egreso: new Date().toISOString().slice(0, 16),
    condiciones_alta: '',
    instrucciones_seguimiento: '',
    proxima_consulta: '',
    es_fallecido: false // Nuevo campo para indicar si es fallecimiento
  });

  useEffect(() => {
    if (id) {
      cargarInternacion();
    }
  }, [id]);

  const cargarInternacion = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/maternidad/internaciones-pediatricas/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        setInternacion(data.data);
      } else {
        setError('Internación no encontrada');
      }
    } catch (error) {
      console.error('Error al cargar internación:', error);
      setError('Error al cargar datos de la internación');
    } finally {
      setLoadingInternacion(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/maternidad/internaciones-pediatricas/${id}/dar-alta`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSuccess(formData.es_fallecido ? 'Fallecimiento registrado exitosamente' : 'Alta registrada exitosamente');
        setTimeout(() => {
          navigate('/maternidad/internaciones-pediatricas/activas');
        }, 2000);
      } else {
        setError(data.message || (formData.es_fallecido ? 'Error al registrar fallecimiento' : 'Error al registrar alta'));
      }
    } catch (error) {
      console.error('Error al registrar alta:', error);
      setError('Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  if (loadingInternacion) {
    return (
      <div style={{ display: 'flex' }}>
        <SidebarMaternidad />
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          <p>Cargando información de la internación...</p>
        </div>
      </div>
    );
  }

  if (!internacion) {
    return (
      <div style={{ display: 'flex' }}>
        <SidebarMaternidad />
        <div className={styles.container}>
          <div className={styles.alertError}>
            Internación no encontrada
          </div>
        </div>
      </div>
    );
  }

  const calcularEdad = (fechaNacimiento) => {
    if (!fechaNacimiento) return 'N/A';
    const hoy = new Date();
    const nacimiento = new Date(fechaNacimiento);
    let años = hoy.getFullYear() - nacimiento.getFullYear();
    let meses = hoy.getMonth() - nacimiento.getMonth();
    
    if (meses < 0) {
      años--;
      meses += 12;
    }
    
    if (años > 0) {
      return `${años} año${años > 1 ? 's' : ''}`;
    } else {
      return `${meses} mes${meses > 1 ? 'es' : ''}`;
    }
  };

  return (
    <div style={{ display: 'flex' }}>
      <SidebarMaternidad />
      <div className={styles.container}>
        <div className={styles.header}>
          <h1>{formData.es_fallecido ? '💔 Registrar Fallecimiento' : '✅ Dar Alta'} - Internación Pediátrica</h1>
          <p>{formData.es_fallecido ? 'Registra el fallecimiento del paciente pediátrico internado.' : 'Registra el alta del paciente pediátrico internado.'}</p>
        </div>

        {/* Información de la internación */}
        <div style={{ 
          background: 'rgba(255, 255, 255, 0.95)', 
          borderRadius: '15px', 
          padding: '20px', 
          marginBottom: '20px',
          border: '1px solid rgba(255, 255, 255, 0.3)'
        }}>
          <h3 style={{ marginTop: 0, color: '#2c3e50' }}>📋 Información de la Internación</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
            <div>
              <strong>Paciente:</strong> {internacion.paciente_nombre}
            </div>
            <div>
              <strong>DNI:</strong> {internacion.paciente_dni}
            </div>
            <div>
              <strong>Edad:</strong> {calcularEdad(internacion.paciente_fecha_nacimiento)}
            </div>
            <div>
              <strong>Fecha Ingreso:</strong> {new Date(internacion.fecha_ingreso).toLocaleString('es-AR')}
            </div>
            <div>
              <strong>Cama:</strong> {internacion.numero_cama || 'Sin asignar'}
            </div>
            <div>
              <strong>Médico:</strong> {internacion.medico_nombre || 'N/A'}
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <strong>Motivo:</strong> {internacion.motivo_internacion}
            </div>
            {internacion.diagnostico && (
              <div style={{ gridColumn: '1 / -1' }}>
                <strong>Diagnóstico:</strong> {internacion.diagnostico}
              </div>
            )}
          </div>
        </div>

        {error && <div className={styles.alertError}>{error}</div>}
        {success && <div className={styles.alertSuccess}>{success}</div>}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label>
              <input
                type="checkbox"
                name="es_fallecido"
                checked={formData.es_fallecido}
                onChange={(e) => {
                  setFormData(prev => ({ 
                    ...prev, 
                    es_fallecido: e.target.checked
                  }));
                }}
                style={{ marginRight: '8px' }}
              />
              Es fallecimiento
            </label>
          </div>

          <div className={styles.formGroup}>
            <label>{formData.es_fallecido ? 'Fecha y Hora de Fallecimiento *' : 'Fecha y Hora de Alta *'}</label>
            <input
              type="datetime-local"
              name="fecha_egreso"
              value={formData.fecha_egreso}
              onChange={handleChange}
              className={styles.input}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label>Condiciones al Alta</label>
            <textarea
              name="condiciones_alta"
              value={formData.condiciones_alta}
              onChange={handleChange}
              className={styles.textarea}
              rows="3"
              placeholder="Condiciones médicas al momento del alta..."
            />
          </div>

          <div className={styles.formGroup}>
            <label>Instrucciones de Seguimiento</label>
            <textarea
              name="instrucciones_seguimiento"
              value={formData.instrucciones_seguimiento}
              onChange={handleChange}
              className={styles.textarea}
              rows="3"
              placeholder="Instrucciones para el seguimiento post-alta..."
            />
          </div>

          <div className={styles.formGroup}>
            <label>Próxima Consulta</label>
            <input
              type="date"
              name="proxima_consulta"
              value={formData.proxima_consulta}
              onChange={handleChange}
              className={styles.input}
            />
          </div>

          <div className={styles.formActions}>
            <button
              type="button"
              onClick={() => navigate('/maternidad/internaciones-pediatricas/activas')}
              className={styles.btnCancelar}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className={styles.btnGuardar}
            >
              {loading ? 'Registrando...' : (formData.es_fallecido ? 'Registrar Fallecimiento' : 'Registrar Alta')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DarAltaPediatrica;

