import React, { useState, useEffect } from 'react';
import SidebarImagenes from '../components/SidebarImagenes';
import styles from '../styles/appLayout.module.css';

const ImagenesDashboard = () => {
  const [estadisticas, setEstadisticas] = useState({
    total_turnos: 0,
    turnos_pendientes: 0,
    turnos_confirmados: 0,
    turnos_completados: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    cargarEstadisticas();
  }, []);

  const cargarEstadisticas = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      // Cargar estadísticas de turnos
      const responseTurnos = await fetch(`${import.meta.env.VITE_API_URL}/imagenes/estadisticas`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      // Cargar estadísticas de Órdenes
      const responseOrdenes = await fetch(`${import.meta.env.VITE_API_URL}/ordenes-imagenes/imagenes/estadisticas`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (responseTurnos.ok && responseOrdenes.ok) {
        const dataTurnos = await responseTurnos.json();
        const dataOrdenes = await responseOrdenes.json();
        
        // Combinar estadísticas
        setEstadisticas({
          ...dataTurnos.estadisticas,
          ...dataOrdenes.estadisticas
        });
      } else {
        setError('Error al cargar estadísticas');
      }
    } catch (error) {
      console.error('Error:', error);
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <SidebarImagenes />
      <div className={styles.mainContent}>
        <div className={styles.card}>
          {/* Header */}
          <div className={styles.header}>
            <h1>Dashboard - Diagnóstico por Imagen</h1>
            <div className={styles.headerInfo}>
              <span className={styles.date}>
                {new Date().toLocaleDateString('es-AR', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </span>
            </div>
          </div>

                                {/* Estadísticas */}
                      <div className={styles.statsGrid}>
                        <div className={styles.statCard}>
                          <div className={styles.statIcon}>📊</div>
                          <div className={styles.statInfo}>
                            <div className={styles.statValue}>{estadisticas.total_turnos}</div>
                            <div className={styles.statLabel}>Total Turnos</div>
                          </div>
                        </div>
                        <div className={styles.statCard}>
                          <div className={styles.statIcon}>⏳</div>
                          <div className={styles.statInfo}>
                            <div className={styles.statValue}>{estadisticas.turnos_pendientes}</div>
                            <div className={styles.statLabel}>Pendientes</div>
                          </div>
                        </div>
                        <div className={styles.statCard}>
                          <div className={styles.statIcon}>✅</div>
                          <div className={styles.statInfo}>
                            <div className={styles.statValue}>{estadisticas.turnos_confirmados}</div>
                            <div className={styles.statLabel}>Confirmados</div>
                          </div>
                        </div>
                        <div className={styles.statCard}>
                          <div className={styles.statIcon}>🏁</div>
                          <div className={styles.statInfo}>
                            <div className={styles.statValue}>{estadisticas.turnos_completados}</div>
                            <div className={styles.statLabel}>Completados</div>
                          </div>
                        </div>
                        <div className={styles.statCard}>
                          <div className={styles.statIcon}>📋</div>
                          <div className={styles.statInfo}>
                            <div className={styles.statValue}>{estadisticas.total_ordenes}</div>
                            <div className={styles.statLabel}>Total Órdenes</div>
                          </div>
                        </div>
                        <div className={styles.statCard}>
                          <div className={styles.statIcon}>⚠</div>
                          <div className={styles.statInfo}>
                            <div className={styles.statValue}>{estadisticas.ordenes_pendientes}</div>
                            <div className={styles.statLabel}>Órdenes Pendientes</div>
                          </div>
                        </div>
                      </div>

          {/* Mensaje de bienvenida */}
          <div className={styles.card}>
            <h2>Bienvenido al Módulo de Diagnóstico por Imagen</h2>
            <p>
              Desde aquí podrás gestionar todos los turnos y estudios de imagen del hospital.
              Utiliza el menú lateral para acceder a las diferentes funcionalidades.
            </p>
          </div>

          {loading && (
            <div className={styles.loadingState}>
              <div className={styles.loadingSpinner}></div>
              <p>Cargando estadísticas...</p>
            </div>
          )}

          {error && (
            <div className={styles.errorState}>
              <div className={styles.errorIcon}>⚠️</div>
              <h4>Error al cargar datos</h4>
              <p>{error}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImagenesDashboard; 
