import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import SidebarMaternidad from '../components/SidebarMaternidad';
import styles from './RegistrarParto.module.css';

const DetalleInternacionPediatrica = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [internacion, setInternacion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const cargarInternacion = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/maternidad/internaciones-pediatricas/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        const data = await response.json();

        if (response.ok && data.success) {
          setInternacion(data.data);
        } else {
          setError(data.message || 'Error al obtener la internación');
        }
      } catch (err) {
        console.error('Error al obtener internación:', err);
        setError('Error al conectar con el servidor');
      } finally {
        setLoading(false);
      }
    };

    cargarInternacion();
  }, [id]);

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

  if (loading) {
    return (
      <div style={{ display: 'flex' }}>
        <SidebarMaternidad />
        <div className={styles.container}>
          <div className={styles.loading}>
            <div className={styles.spinner}></div>
            <p>Cargando información de la internación...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!internacion || error) {
    return (
      <div style={{ display: 'flex' }}>
        <SidebarMaternidad />
        <div className={styles.container}>
          <div className={styles.alertError}>
            {error || 'Internación no encontrada'}
          </div>
          <button
            type="button"
            className={styles.btnCancelar}
            onClick={() => navigate('/maternidad/internaciones-pediatricas/activas')}
          >
            Volver
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex' }}>
      <SidebarMaternidad />
      <div className={styles.container}>
        <div className={styles.header}>
          <h1>🏥 Detalle de Internación Pediátrica</h1>
          <p>Información completa de la internación seleccionada.</p>
        </div>

        <div
          style={{
            background: 'rgba(255, 255, 255, 0.95)',
            borderRadius: '15px',
            padding: '20px',
            marginBottom: '20px',
            border: '1px solid rgba(255, 255, 255, 0.3)'
          }}
        >
          <h3 style={{ marginTop: 0, color: '#2c3e50' }}>👶 Datos del Paciente</h3>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '15px'
            }}
          >
            <div>
              <strong>Nombre:</strong> {internacion.paciente_nombre}
            </div>
            <div>
              <strong>DNI:</strong> {internacion.paciente_dni}
            </div>
            <div>
              <strong>Edad:</strong> {calcularEdad(internacion.paciente_fecha_nacimiento)}
            </div>
            <div>
              <strong>Teléfono:</strong> {internacion.paciente_telefono || 'N/A'}
            </div>
          </div>
        </div>

        <div
          style={{
            background: 'rgba(255, 255, 255, 0.95)',
            borderRadius: '15px',
            padding: '20px',
            marginBottom: '20px',
            border: '1px solid rgba(255, 255, 255, 0.3)'
          }}
        >
          <h3 style={{ marginTop: 0, color: '#2c3e50' }}>🛏️ Datos de la Internación</h3>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '15px'
            }}
          >
            <div>
              <strong>Fecha de Ingreso:</strong>{' '}
              {new Date(internacion.fecha_ingreso).toLocaleString('es-AR')}
            </div>
            <div>
              <strong>Cama:</strong>{' '}
              {internacion.numero_cama
                ? `${internacion.numero_cama} - ${internacion.nombre_cama || ''}`
                : 'Sin asignar'}
            </div>
            <div>
              <strong>Médico a Cargo:</strong> {internacion.medico_nombre || 'N/A'}
            </div>
            <div>
              <strong>Estado:</strong> {internacion.estado}
            </div>
          </div>

          <div style={{ marginTop: '15px' }}>
            <strong>Motivo de Internación:</strong>
            <p>{internacion.motivo_internacion}</p>
          </div>

          {internacion.diagnostico && (
            <div style={{ marginTop: '10px' }}>
              <strong>Diagnóstico:</strong>
              <p>{internacion.diagnostico}</p>
            </div>
          )}

          {internacion.observaciones && (
            <div style={{ marginTop: '10px' }}>
              <strong>Observaciones:</strong>
              <p>{internacion.observaciones}</p>
            </div>
          )}
        </div>

        <div className={styles.formActions}>
          <button
            type="button"
            className={styles.btnCancelar}
            onClick={() => navigate('/maternidad/internaciones-pediatricas/activas')}
          >
            Volver
          </button>
          {internacion.estado === 'activa' && (
            <button
              type="button"
              className={styles.btnGuardar}
              onClick={() =>
                navigate(`/maternidad/internaciones-pediatricas/${internacion.id}/dar-alta`)
              }
            >
              Dar Alta
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default DetalleInternacionPediatrica;


