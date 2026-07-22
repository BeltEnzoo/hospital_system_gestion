import React, { useState, useEffect } from 'react';
import SidebarEstadistica from '../components/SidebarEstadistica';
import styles from './DashboardMaternidad.module.css';

const EstadisticasCaps = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    fecha_desde: '',
    fecha_hasta: '',
  });

  const [datos, setDatos] = useState({
    totalCaps: 0,
    capsActivos: 0,
    totalEspecialidades: 0,
    totalProfesionales: 0,
  });

  useEffect(() => {
    cargarDatos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtros]);

  const cargarDatos = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

      // Obtener lista de CAPS
      const capsResp = await fetch(`${API}/caps`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      let totalCaps = 0;
      let capsActivos = 0;
      let totalEspecialidades = 0;
      let totalProfesionales = 0;

      if (capsResp.ok) {
        const data = await capsResp.json();
        const caps = data.data || [];
        
        totalCaps = caps.length;
        capsActivos = caps.filter((cap) => cap.estado === 'activo').length;
        totalEspecialidades = caps.reduce((sum, cap) => sum + (cap.total_especialidades || 0), 0);
        totalProfesionales = caps.reduce((sum, cap) => sum + (cap.total_profesionales || 0), 0);
      }

      // TODO: Para consultas médicas con filtros de fecha, necesitaríamos un endpoint específico
      // Por ahora, mostramos estadísticas básicas de CAPS

      setDatos({
        totalCaps,
        capsActivos,
        totalEspecialidades,
        totalProfesionales,
      });
    } catch (err) {
      console.error('Error al cargar estadísticas de CAPS:', err);
      setError('Error al cargar estadísticas de CAPS');
    } finally {
      setLoading(false);
    }
  };

  const handleFiltroChange = (e) => {
    const { name, value } = e.target;
    setFiltros((prev) => ({ ...prev, [name]: value }));
  };

  const limpiarFiltros = () => {
    setFiltros({
      fecha_desde: '',
      fecha_hasta: '',
    });
  };

  return (
    <div style={{ display: 'flex' }}>
      <SidebarEstadistica />
      <main
        className={styles.container}
        style={{ background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)' }}
      >
        <div className={styles.header}>
          <div className={styles.headerContent}>
            <h1>🏡 Estadísticas de CAPS</h1>
            <p>Análisis de consultas y atención en Centros de Atención Primaria de la Salud.</p>
          </div>
        </div>

        {/* Filtros */}
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.95)',
            borderRadius: '15px',
            padding: '20px',
            marginBottom: '25px',
            border: '1px solid rgba(255, 255, 255, 0.2)',
          }}
        >
          <h3 style={{ marginTop: 0, marginBottom: '15px', color: '#2c3e50' }}>Filtros</h3>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '15px',
            }}
          >
            <div>
              <label style={{ display: 'block', marginBottom: 5, fontWeight: 600 }}>
                Fecha Desde:
              </label>
              <input
                type="date"
                name="fecha_desde"
                value={filtros.fecha_desde}
                onChange={handleFiltroChange}
                style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid #ddd' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 5, fontWeight: 600 }}>
                Fecha Hasta:
              </label>
              <input
                type="date"
                name="fecha_hasta"
                value={filtros.fecha_hasta}
                onChange={handleFiltroChange}
                style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid #ddd' }}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button
                type="button"
                onClick={limpiarFiltros}
                style={{
                  padding: '10px 20px',
                  borderRadius: 20,
                  border: 'none',
                  background: '#95a5a6',
                  color: 'white',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Limpiar filtros
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className={styles.loading}>
            <div className={styles.spinner}></div>
            <p>Cargando estadísticas de CAPS...</p>
          </div>
        ) : (
          <>
            {error && <div className={styles.alertError}>{error}</div>}

            {/* KPIs */}
            <div className={styles.estadisticasGrid}>
              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>🏡</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.totalCaps}</h3>
                  <p>Total CAPS</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>✅</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.capsActivos}</h3>
                  <p>CAPS Activos</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>🩺</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.totalEspecialidades}</h3>
                  <p>Total Especialidades</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>👨‍⚕️</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.totalProfesionales}</h3>
                  <p>Total Profesionales</p>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default EstadisticasCaps;


