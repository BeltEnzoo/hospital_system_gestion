import React, { useEffect, useState } from 'react';
import SidebarMedico from '../components/SidebarMedico';
import styles from './MedicoDashboard.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const MedicoDashboard = () => {
  const [turnos, setTurnos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [accion, setAccion] = useState('');
  const [contextoTrabajo, setContextoTrabajo] = useState(null);
  const [capsId, setCapsId] = useState(null);

  const fetchTurnos = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/turnos/medico-dia`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setTurnos(data);
      else setError(data.message || 'Error al cargar turnos');
    } catch (err) {
      setError('Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    obtenerContextoTrabajo();
    fetchTurnos();
  }, []);

  const obtenerContextoTrabajo = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/profesional/sesion/actual', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.data) {
          setContextoTrabajo(data.data);
          // Establecer caps_id si está en modo CAPS
          if (data.data.modo === 'caps') {
            setCapsId(data.data.caps_id);
          } else {
            setCapsId(null);
          }
        }
      }
    } catch (error) {
      console.error('Error al obtener contexto de trabajo:', error);
    }
  };

  // Función para obtener el caps_id actual (puede ser usada por otros componentes)
  const getCapsId = () => {
    return capsId;
  };

  // Función para verificar si está en modo CAPS
  const isCapsMode = () => {
    return contextoTrabajo && contextoTrabajo.modo === 'caps';
  };

  const marcarAsistio = async (id) => {
    setAccion('asistio-' + id);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/turnos/${id}/asistio`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      await res.json();
      fetchTurnos();
    } catch (err) {
      setError('Error al marcar como asistido');
    } finally {
      setAccion('');
    }
  };

  const marcarAusente = async (id) => {
    setAccion('ausente-' + id);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/turnos/${id}/ausente`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      await res.json();
      fetchTurnos();
    } catch (err) {
      setError('Error al marcar como ausente');
    } finally {
      setAccion('');
    }
  };

  return (
    <div className={styles.pageContainer}>
      <SidebarMedico />
      <main className={styles.mainContent}>
        <div className={styles.cardContainer}>
          {/* Header con contexto */}
          {contextoTrabajo && (
            <div style={{
              background: contextoTrabajo.modo === 'hospital' ? '#e3f2fd' : '#fff3e0',
              border: `2px solid ${contextoTrabajo.modo === 'hospital' ? '#2196f3' : '#ff9800'}`,
              borderRadius: '10px',
              padding: '15px 20px',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '15px'
            }}>
              <div style={{
                fontSize: '1.5rem',
                background: contextoTrabajo.modo === 'hospital' ? '#2196f3' : '#ff9800',
                color: 'white',
                borderRadius: '50%',
                width: '40px',
                height: '40px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {contextoTrabajo.modo === 'hospital' ? '🏥' : '🏘️'}
              </div>
              <div>
                <h3 style={{
                  margin: '0 0 5px 0',
                  color: '#2c3e50',
                  fontSize: '1.2rem'
                }}>
                  {contextoTrabajo.modo === 'hospital' ? 'Hospital Eva Perón' : contextoTrabajo.caps_nombre}
                </h3>
                <p style={{
                  margin: '0',
                  color: '#7f8c8d',
                  fontSize: '0.9rem'
                }}>
                  {contextoTrabajo.modo === 'hospital' ? 'Consultas, guardia, UTI...' : contextoTrabajo.caps_direccion}
                </p>
              </div>
            </div>
          )}
          
          <h2 className={styles.pageTitle}>Dashboard del Médico</h2>
          <p>
            Bienvenido/a. Aquí podrás ver tus pacientes, turnos y registrar evoluciones.
            {isCapsMode() && (
              <span style={{ 
                display: 'block', 
                marginTop: '8px', 
                padding: '8px 12px', 
                background: '#fff3e0', 
                border: '1px solid #ff9800', 
                borderRadius: '6px',
                fontSize: '0.9rem',
                color: '#e65100'
              }}>
                🏘️ <strong>Modo CAPS:</strong> Todas las acciones se registrarán en {contextoTrabajo?.caps_nombre}
              </span>
            )}
          </p>
          <h3 style={{marginTop:32, marginBottom:16}}>Turnos del día</h3>
          {loading ? (
            <p>Cargando turnos...</p>
          ) : error ? (
            <p className={styles.errorMessage}>{error}</p>
          ) : turnos.length === 0 ? (
            <p>No tienes turnos asignados para hoy.</p>
          ) : (
            <table className={styles.ingresosTable}>
              <thead>
                <tr>
                  <th>Hora</th>
                  <th>Paciente</th>
                  <th>Especialidad</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {turnos.map(turno => (
                  <tr key={turno.id} style={turno.estado !== 'pendiente' ? { opacity: 0.6, pointerEvents: 'none' } : {}}>
                    <td>{turno.hora}</td>
                    <td>{turno.paciente}</td>
                    <td>{turno.especialidad}</td>
                    <td>{turno.estado}</td>
                    <td>
                      <button
                        className={styles.addButton}
                        style={{background:'#388e3c', color:'#fff', marginRight:8, padding:'4px 12px'}}
                        disabled={turno.estado !== 'pendiente' || accion === 'asistio-' + turno.id}
                        onClick={() => marcarAsistio(turno.id)}
                      >
                        Asistió
                      </button>
                      <button
                        className={styles.addButton}
                        style={{background:'#fbc02d', color:'#222', padding:'4px 12px'}}
                        disabled={turno.estado !== 'pendiente' || accion === 'ausente-' + turno.id}
                        onClick={() => marcarAusente(turno.id)}
                      >
                        Ausente
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
};

export default MedicoDashboard; 
