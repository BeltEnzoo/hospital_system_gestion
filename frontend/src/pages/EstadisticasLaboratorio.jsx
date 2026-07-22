import React, { useState, useEffect } from 'react';
import SidebarEstadistica from '../components/SidebarEstadistica';
import styles from './DashboardMaternidad.module.css';

const EstadisticasLaboratorio = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    fecha_desde: '',
    fecha_hasta: '',
  });

  const [datos, setDatos] = useState({
    totalOrdenes: 0,
    ordenesPendientes: 0,
    ordenesEnProceso: 0,
    ordenesCompletadas: 0,
    ordenesCanceladas: 0,
    totalTurnos: 0,
    turnosPendientes: 0,
    turnosConfirmados: 0,
    turnosCompletados: 0,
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

      // Obtener estadísticas de turnos de laboratorio
      const hoy = new Date().toISOString().split('T')[0];
      const turnosResp = await fetch(`${API}/laboratorio/estadisticas?fecha=${hoy}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Obtener estadísticas de Órdenes de laboratorio
      const ordenesResp = await fetch(`${API}/ordenes-laboratorio/estadisticas?fecha=${hoy}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      let totalOrdenes = 0;
      let ordenesPendientes = 0;
      let ordenesEnProceso = 0;
      let ordenesCompletadas = 0;
      let ordenesCanceladas = 0;
      let totalTurnos = 0;
      let turnosPendientes = 0;
      let turnosConfirmados = 0;
      let turnosCompletados = 0;

      if (turnosResp.ok) {
        const data = await turnosResp.json();
        const stats = data.estadisticas || {};
        totalTurnos = parseInt(stats.total_turnos || 0);
        turnosPendientes = parseInt(stats.turnos_pendientes || 0);
        turnosConfirmados = parseInt(stats.turnos_confirmados || 0);
        turnosCompletados = parseInt(stats.turnos_completados || 0);
      }

      if (ordenesResp.ok) {
        const data = await ordenesResp.json();
        const stats = data.estadisticas || {};
        totalOrdenes = parseInt(stats.total_ordenes || 0);
        ordenesPendientes = parseInt(stats.ordenes_pendientes || 0);
        ordenesEnProceso = parseInt(stats.ordenes_en_proceso || 0);
        ordenesCompletadas = parseInt(stats.ordenes_completadas || 0);
        ordenesCanceladas = parseInt(stats.ordenes_canceladas || 0);
      }

      // TODO: Implementar filtros de fecha cuando los endpoints los soporten

      setDatos({
        totalOrdenes,
        ordenesPendientes,
        ordenesEnProceso,
        ordenesCompletadas,
        ordenesCanceladas,
        totalTurnos,
        turnosPendientes,
        turnosConfirmados,
        turnosCompletados,
      });
    } catch (err) {
      console.error('Error al cargar estadísticas de laboratorio:', err);
      setError('Error al cargar estadísticas de laboratorio');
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
            <h1>🧪 Estadísticas de Laboratorio</h1>
            <p>Análisis de Órdenes y estudios de laboratorio.</p>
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
            <p>Cargando estadísticas de laboratorio...</p>
          </div>
        ) : (
          <>
            {error && <div className={styles.alertError}>{error}</div>}

            {/* KPIs de Órdenes */}
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2>Órdenes de Laboratorio</h2>
              </div>
              <div className={styles.estadisticasGrid}>
                <div className={styles.estadisticaCardStats}>
                  <div className={styles.estadisticaIconStats}>🧪</div>
                  <div className={styles.estadisticaContent}>
                    <h3>{datos.totalOrdenes}</h3>
                    <p>Total Órdenes</p>
                  </div>
                </div>

                <div className={styles.estadisticaCardStats}>
                  <div className={styles.estadisticaIconStats}>⏳</div>
                  <div className={styles.estadisticaContent}>
                    <h3>{datos.ordenesPendientes}</h3>
                    <p>Pendientes</p>
                  </div>
                </div>

                <div className={styles.estadisticaCardStats}>
                  <div className={styles.estadisticaIconStats}>🔄</div>
                  <div className={styles.estadisticaContent}>
                    <h3>{datos.ordenesEnProceso}</h3>
                    <p>En Proceso</p>
                  </div>
                </div>

                <div className={styles.estadisticaCardStats}>
                  <div className={styles.estadisticaIconStats}>✅</div>
                  <div className={styles.estadisticaContent}>
                    <h3>{datos.ordenesCompletadas}</h3>
                    <p>Completadas</p>
                  </div>
                </div>

                <div className={styles.estadisticaCardStats}>
                  <div className={styles.estadisticaIconStats}>❌</div>
                  <div className={styles.estadisticaContent}>
                    <h3>{datos.ordenesCanceladas}</h3>
                    <p>Canceladas</p>
                  </div>
                </div>
              </div>
            </div>

            {/* KPIs de Turnos */}
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2>Turnos de Laboratorio</h2>
              </div>
              <div className={styles.estadisticasGrid}>
                <div className={styles.estadisticaCardStats}>
                  <div className={styles.estadisticaIconStats}>📅</div>
                  <div className={styles.estadisticaContent}>
                    <h3>{datos.totalTurnos}</h3>
                    <p>Total Turnos</p>
                  </div>
                </div>

                <div className={styles.estadisticaCardStats}>
                  <div className={styles.estadisticaIconStats}>⏳</div>
                  <div className={styles.estadisticaContent}>
                    <h3>{datos.turnosPendientes}</h3>
                    <p>Pendientes</p>
                  </div>
                </div>

                <div className={styles.estadisticaCardStats}>
                  <div className={styles.estadisticaIconStats}>✓</div>
                  <div className={styles.estadisticaContent}>
                    <h3>{datos.turnosConfirmados}</h3>
                    <p>Confirmados</p>
                  </div>
                </div>

                <div className={styles.estadisticaCardStats}>
                  <div className={styles.estadisticaIconStats}>✅</div>
                  <div className={styles.estadisticaContent}>
                    <h3>{datos.turnosCompletados}</h3>
                    <p>Completados</p>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default EstadisticasLaboratorio;


