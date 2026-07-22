import React, { useState, useEffect } from 'react';
import SidebarEstadistica from '../components/SidebarEstadistica';
import styles from './DashboardMaternidad.module.css';

const EstadisticasCirugia = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    fecha_desde: '',
    fecha_hasta: '',
  });

  const [datos, setDatos] = useState({
    cirugiasHoy: 0,
    total: 0,
    programadas: 0,
    realizadas: 0,
    canceladas: 0,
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

      const hoy = new Date().toISOString().split('T')[0];

      // Obtener todas las cirugías (sin filtro de fecha para poder filtrar en el frontend)
      const cirugiasResp = await fetch(`${API}/cirugias`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      let cirugiasHoy = 0;
      let total = 0;
      let programadas = 0;
      let realizadas = 0;
      let canceladas = 0;

      if (cirugiasResp.ok) {
        const data = await cirugiasResp.json();
        let cirugias = Array.isArray(data) ? data : data.data || [];

        // Filtrar por fechas si están definidas
        if (filtros.fecha_desde || filtros.fecha_hasta) {
          cirugias = cirugias.filter((c) => {
            if (!c.fecha_programada) return false;
            const fechaCirugia = new Date(c.fecha_programada).toISOString().split('T')[0];
            if (filtros.fecha_desde && fechaCirugia < filtros.fecha_desde) return false;
            if (filtros.fecha_hasta && fechaCirugia > filtros.fecha_hasta) return false;
            return true;
          });
        }

        total = cirugias.length;

        // Contar cirugías de hoy
        cirugias.forEach((c) => {
          if (c.fecha_programada) {
            const fechaCirugia = new Date(c.fecha_programada).toISOString().split('T')[0];
            if (fechaCirugia === hoy) cirugiasHoy++;
          }

          const estado = (c.estado || '').toLowerCase();
          if (estado === 'programada') programadas++;
          else if (estado === 'realizada') realizadas++;
          else if (estado === 'cancelada') canceladas++;
        });
      }

      setDatos({
        cirugiasHoy,
        total,
        programadas,
        realizadas,
        canceladas,
      });
    } catch (err) {
      console.error('Error al cargar estadísticas de cirugía:', err);
      setError('Error al cargar estadísticas de cirugía');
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
            <h1>🔪 Estadísticas de Cirugía</h1>
            <p>Análisis de cirugías programadas y realizadas.</p>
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
            <p>Cargando estadísticas de cirugía...</p>
          </div>
        ) : (
          <>
            {error && <div className={styles.alertError}>{error}</div>}

            {/* KPIs */}
            <div className={styles.estadisticasGrid}>
              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>🔪</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.cirugiasHoy}</h3>
                  <p>Cirugías Hoy</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>📊</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.total}</h3>
                  <p>Total Cirugías</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>📅</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.programadas}</h3>
                  <p>Programadas</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>✅</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.realizadas}</h3>
                  <p>Realizadas</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>❌</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.canceladas}</h3>
                  <p>Canceladas</p>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default EstadisticasCirugia;


