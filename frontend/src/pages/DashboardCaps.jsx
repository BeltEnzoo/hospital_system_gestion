import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SidebarSistemas from '../components/SidebarSistemas';
import styles from './DashboardCaps.module.css';

const DashboardCaps = () => {
  const [estadisticas, setEstadisticas] = useState({
    totalCaps: 0,
    capsActivos: 0,
    totalEspecialidades: 0,
    totalProfesionales: 0
  });
  const [capsRecientes, setCapsRecientes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarEstadisticas();
  }, []);

  const cargarEstadisticas = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/caps', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        const caps = data.data || [];
        
        // Calcular estadísticas
        const totalCaps = caps.length;
        const capsActivos = caps.filter(cap => cap.estado === 'activo').length;
        const totalEspecialidades = caps.reduce((sum, cap) => sum + (cap.total_especialidades || 0), 0);
        const totalProfesionales = caps.reduce((sum, cap) => sum + (cap.total_profesionales || 0), 0);

        setEstadisticas({
          totalCaps,
          capsActivos,
          totalEspecialidades,
          totalProfesionales
        });

        // Mostrar CAPS más recientes (últimos 5)
        setCapsRecientes(caps.slice(0, 5));
      }
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTipoColor = (tipo) => {
    return tipo === 'especial' ? '#e74c3c' : '#3498db';
  };

  const getTipoIcon = (tipo) => {
    return tipo === 'especial' ? '🏥' : '🏘️';
  };

  if (loading) {
    return (
      <SidebarSistemas>
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          <p>Cargando dashboard...</p>
        </div>
      </SidebarSistemas>
    );
  }

  return (
    <SidebarSistemas>
      <div className={styles.container}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerContent}>
            <h1>🏥 Gestión de CAPS</h1>
            <p>Administración de Centros de Atención Primaria de Salud</p>
          </div>
          <div className={styles.headerActions}>
            <Link to="/sistemas/caps/nuevo" className={styles.btnNuevo}>
              ➕ Nuevo CAPS
            </Link>
          </div>
        </div>

        {/* Estadísticas */}
        <div className={styles.estadisticasGrid}>
          <div className={styles.estadisticaCard}>
            <div className={styles.estadisticaIcon}>🏥</div>
            <div className={styles.estadisticaContent}>
              <h3>{estadisticas.totalCaps}</h3>
              <p>Total CAPS</p>
            </div>
          </div>

          <div className={styles.estadisticaCard}>
            <div className={styles.estadisticaIcon}>✅</div>
            <div className={styles.estadisticaContent}>
              <h3>{estadisticas.capsActivos}</h3>
              <p>CAPS Activos</p>
            </div>
          </div>

          <div className={styles.estadisticaCard}>
            <div className={styles.estadisticaIcon}>🏷️</div>
            <div className={styles.estadisticaContent}>
              <h3>{estadisticas.totalEspecialidades}</h3>
              <p>Especialidades</p>
            </div>
          </div>

          <div className={styles.estadisticaCard}>
            <div className={styles.estadisticaIcon}>👥</div>
            <div className={styles.estadisticaContent}>
              <h3>{estadisticas.totalProfesionales}</h3>
              <p>Profesionales</p>
            </div>
          </div>
        </div>

        {/* CAPS Recientes */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2>📍 CAPS Recientes</h2>
            <Link to="/sistemas/caps" className={styles.verTodos}>
              Ver todos →
            </Link>
          </div>

          <div className={styles.capsGrid}>
            {capsRecientes.map((cap) => (
              <div key={cap.id} className={styles.capCard}>
                <div className={styles.capHeader}>
                  <div className={styles.capInfo}>
                    <h3>{cap.nombre}</h3>
                    <p>{cap.direccion}</p>
                  </div>
                  <div className={styles.capTipo}>
                    <span 
                      className={styles.tipoBadge}
                      style={{ backgroundColor: getTipoColor(cap.tipo) }}
                    >
                      {getTipoIcon(cap.tipo)} {cap.tipo.toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className={styles.capStats}>
                  <div className={styles.stat}>
                    <span className={styles.statNumber}>{cap.total_especialidades || 0}</span>
                    <span className={styles.statLabel}>Especialidades</span>
                  </div>
                  <div className={styles.stat}>
                    <span className={styles.statNumber}>{cap.total_profesionales || 0}</span>
                    <span className={styles.statLabel}>Profesionales</span>
                  </div>
                </div>

                <div className={styles.capActions}>
                  <Link 
                    to={`/sistemas/caps/${cap.id}`} 
                    className={styles.btnVer}
                  >
                    👁️ Ver Detalles
                  </Link>
                  <Link 
                    to={`/sistemas/caps/${cap.id}/editar`} 
                    className={styles.btnEditar}
                  >
                    ✏️ Editar
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Acciones Rápidas */}
        <div className={styles.section}>
          <h2>🚀 Acciones Rápidas</h2>
          <div className={styles.accionesGrid}>
            <Link to="/sistemas/caps/nuevo" className={styles.accionCard}>
              <div className={styles.accionIcon}>➕</div>
              <h3>Crear CAPS</h3>
              <p>Agregar nuevo Centro de Atención Primaria</p>
            </Link>

            <Link to="/sistemas/caps" className={styles.accionCard}>
              <div className={styles.accionIcon}>📋</div>
              <h3>Gestionar CAPS</h3>
              <p>Ver y administrar todos los CAPS</p>
            </Link>

            <Link to="/sistemas/profesionales" className={styles.accionCard}>
              <div className={styles.accionIcon}>👥</div>
              <h3>Profesionales</h3>
              <p>Gestionar personal médico</p>
            </Link>

            <Link to="/sistemas/especialidades" className={styles.accionCard}>
              <div className={styles.accionIcon}>🏷️</div>
              <h3>Especialidades</h3>
              <p>Configurar especialidades médicas</p>
            </Link>
          </div>
        </div>
      </div>
    </SidebarSistemas>
  );
};

export default DashboardCaps;

