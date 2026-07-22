import React, { useState, useEffect } from 'react';
import SidebarEstadistica from '../components/SidebarEstadistica';
import styles from './DashboardMaternidad.module.css';

const EstadisticasVacunacion = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    fecha_desde: '',
    fecha_hasta: '',
  });

  const [datos, setDatos] = useState({
    total: 0,
    hoy: 0,
    aplicadasHoy: 0,
    stockBajo: 0,
    pendientes: 0,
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

      // Obtener estadísticas de vacunación
      const estadisticasResp = await fetch(`${API}/vacunacion/estadisticas`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Obtener historial de vacunas para calcular totales con filtros
      // Nota: Necesitaríamos un endpoint que acepte filtros de fecha
      let total = 0;
      let hoy = 0;
      let aplicadasHoy = 0;
      let stockBajo = 0;
      let pendientes = 0;

      if (estadisticasResp.ok) {
        const data = await estadisticasResp.json();
        aplicadasHoy = data.aplicadasHoy || 0;
        stockBajo = data.stockBajo || 0;
        pendientes = data.pendientes || 0;
        hoy = aplicadasHoy;
      }

      // TODO: Si hay filtros de fecha, necesitaríamos un endpoint que los soporte
      // Por ahora, mostramos las estadísticas del día actual
      total = aplicadasHoy;

      setDatos({
        total,
        hoy,
        aplicadasHoy,
        stockBajo,
        pendientes,
      });
    } catch (err) {
      console.error('Error al cargar estadísticas de vacunación:', err);
      setError('Error al cargar estadísticas de vacunación');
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
            <h1>💉 Estadísticas de Vacunación</h1>
            <p>Análisis de vacunaciones realizadas en el hospital.</p>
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
            <p>Cargando estadísticas de vacunación...</p>
          </div>
        ) : (
          <>
            {error && <div className={styles.alertError}>{error}</div>}

            {/* KPIs */}
            <div className={styles.estadisticasGrid}>
              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>💉</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.total}</h3>
                  <p>Total Vacunaciones</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>📅</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.aplicadasHoy}</h3>
                  <p>Vacunaciones Hoy</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>⏳</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.pendientes}</h3>
                  <p>Pendientes</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>⚠️</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.stockBajo}</h3>
                  <p>Stock Bajo</p>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default EstadisticasVacunacion;


