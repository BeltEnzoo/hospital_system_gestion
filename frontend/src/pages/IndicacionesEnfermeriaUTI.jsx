import React, { useState, useEffect } from 'react';
import SidebarEnfermeriaUTI from '../components/SidebarEnfermeriaUTI';
import styles from './IndicacionesMedicasUTI.module.css';

const IndicacionesEnfermeriaUTI = () => {
  const [indicaciones, setIndicaciones] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtros, setFiltros] = useState({
    estado: 'todas',
    paciente: 'todos'
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      // Cargar indicaciones médicas reales
      const responseIndicaciones = await fetch('/api/ingreso-uti/indicaciones-medicas', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (responseIndicaciones.ok) {
        const dataIndicaciones = await responseIndicaciones.json();
        console.log('✅ Indicaciones cargadas:', dataIndicaciones.data);
        
        // Transformar datos del backend al formato esperado
        const indicacionesTransformadas = (dataIndicaciones.data || []).map(ind => ({
          id: ind.indicacion_id,
          paciente: ind.paciente_nombre,
          cama: `Cama ${ind.numero_cama}`,
          indicacion: `${ind.medicamento} ${ind.dosis} ${ind.frecuencia} ${ind.via_administracion}`,
          fecha: new Date(ind.fecha_creacion).toLocaleString('es-ES'),
          estado: ind.estado === 'activa' ? 'pendiente' : ind.estado,
          prioridad: ind.prioridad,
          observaciones: ind.observaciones
        }));
        
        setIndicaciones(indicacionesTransformadas);
      } else {
        console.error('Error cargando indicaciones:', responseIndicaciones.status);
        setIndicaciones([]);
      }
      
      // Cargar pacientes activos
      const responsePacientes = await fetch('/api/ingreso-uti/pacientes-activos', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (responsePacientes.ok) {
        const dataPacientes = await responsePacientes.json();
        console.log('✅ Pacientes cargados:', dataPacientes.data);
        setPacientes(dataPacientes.data || []);
      } else {
        console.error('Error cargando pacientes:', responsePacientes.status);
        setPacientes([]);
      }
      
    } catch (error) {
      console.error('Error cargando datos:', error);
      setIndicaciones([]);
      setPacientes([]);
    } finally {
      setLoading(false);
    }
  };

  const handleMarcarCompletada = async (indicacionId) => {
    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch(`/api/ingreso-uti/indicaciones/${indicacionId}/completar`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          observaciones: 'Indicación completada por enfermería UTI'
        })
      });
      
      if (!response.ok) {
        throw new Error('Error al marcar indicación como completada');
      }
      
      const data = await response.json();
      
      if (data.success) {
        // Actualizar la lista de indicaciones
        await cargarDatos();
        alert('✅ Indicación marcada como completada exitosamente');
      } else {
        alert('❌ Error: ' + data.message);
      }
    } catch (error) {
      console.error('Error al marcar indicación como completada:', error);
      alert('❌ Error al marcar indicación como completada');
    }
  };

  const estadisticas = {
    total: indicaciones.length,
    pendientes: indicaciones.filter(i => i.estado === 'pendiente').length,
    enProgreso: indicaciones.filter(i => i.estado === 'en_progreso').length,
    completadas: indicaciones.filter(i => i.estado === 'completada').length
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <SidebarEnfermeriaUTI />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <p>Cargando indicaciones...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <SidebarEnfermeriaUTI />
      <div className={styles.pageContainer}>
        <main className={styles.mainContent}>
          <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
              <div className={styles.titleSection}>
                <h1>💊 Indicaciones Médicas UTI</h1>
                <p>Indicaciones enviadas por el médico de Terapia Intensiva</p>
              </div>
            </div>

            {/* Estadísticas */}
            <div className={styles.statsContainer}>
              <div className={styles.statCard}>
                <div className={styles.statIcon}>📋</div>
                <div className={styles.statContent}>
                  <h3>Total</h3>
                  <p className={styles.statValue}>{estadisticas.total}</p>
                </div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statIcon}>⏳</div>
                <div className={styles.statContent}>
                  <h3>Pendientes</h3>
                  <p className={styles.statValue}>{estadisticas.pendientes}</p>
                </div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statIcon}>🔄</div>
                <div className={styles.statContent}>
                  <h3>En Progreso</h3>
                  <p className={styles.statValue}>{estadisticas.enProgreso}</p>
                </div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statIcon}>✅</div>
                <div className={styles.statContent}>
                  <h3>Completadas</h3>
                  <p className={styles.statValue}>{estadisticas.completadas}</p>
                </div>
              </div>
            </div>

            {/* Filtros */}
            <div className={styles.filtersContainer}>
              <div className={styles.filterGroup}>
                <label>Estado:</label>
                <select 
                  value={filtros.estado}
                  onChange={(e) => setFiltros({...filtros, estado: e.target.value})}
                >
                  <option value="todas">Todas</option>
                  <option value="pendiente">Pendientes</option>
                  <option value="en_progreso">En Progreso</option>
                  <option value="completada">Completadas</option>
                </select>
              </div>
            </div>

            {/* Lista de Indicaciones */}
            <div className={styles.indicacionesContainer}>
              <h2>Indicaciones Médicas</h2>
              
              {indicaciones.length === 0 ? (
                <div className={styles.noData}>
                  <p>No hay indicaciones médicas disponibles</p>
                </div>
              ) : (
                <div className={styles.indicacionesList}>
                  {indicaciones
                    .filter(ind => filtros.estado === 'todas' || ind.estado === filtros.estado)
                    .map((indicacion) => (
                    <div key={indicacion.id} className={styles.indicacionCard}>
                      <div className={styles.indicacionHeader}>
                        <div className={styles.pacienteInfo}>
                          <h3>{indicacion.paciente}</h3>
                          <span className={styles.camaBadge}>{indicacion.cama}</span>
                        </div>
                        <div className={styles.indicacionMeta}>
                          <span className={`${styles.prioridadBadge} ${styles[indicacion.prioridad]}`}>
                            {indicacion.prioridad.toUpperCase()}
                          </span>
                          <span className={`${styles.estadoBadge} ${styles[indicacion.estado]}`}>
                            {indicacion.estado.replace('_', ' ').toUpperCase()}
                          </span>
                        </div>
                      </div>
                      
                      <div className={styles.indicacionContent}>
                        <p><strong>Indicación:</strong> {indicacion.indicacion}</p>
                        <p><strong>Fecha:</strong> {indicacion.fecha}</p>
                      </div>
                      
                      {indicacion.estado === 'pendiente' && (
                        <div className={styles.indicacionActions}>
                          <button 
                            className={styles.actionButton}
                            onClick={() => handleMarcarCompletada(indicacion.id)}
                          >
                            Marcar como Completada
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default IndicacionesEnfermeriaUTI;
