import React, { useState, useEffect } from 'react';
import SidebarEstadistica from '../components/SidebarEstadistica';
import styles from './DashboardMaternidad.module.css';

const EstadisticasConsultorios = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    fecha_desde: '',
    fecha_hasta: '',
  });

  const [datos, setDatos] = useState({
    turnosHoy: 0,
    total: 0,
    confirmados: 0,
    cancelados: 0,
    asistidos: 0,
    ausentes: 0,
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

      const hoy = new Date().toISOString().split('T')[0];

      // Obtener turnos de hoy primero
      const turnosHoyResp = await fetch(`${API}/turnos/admin?fecha=${hoy}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Para obtener totales con filtros, necesitamos obtener todos los turnos y filtrar
      // Nota: El endpoint /admin solo acepta fecha específica, así que obtendremos turnos día por día
      // o usaremos un rango si está disponible
      let turnosHoy = 0;
      let total = 0;
      let confirmados = 0;
      let cancelados = 0;
      let asistidos = 0;
      let ausentes = 0;
      let pendientes = 0;

      if (turnosHoyResp.ok) {
        const data = await turnosHoyResp.json();
        const turnos = Array.isArray(data) ? data : data.data || [];
        turnosHoy = turnos.length;
        turnos.forEach((t) => {
          const estado = (t.estado || '').toLowerCase();
          if (estado === 'confirmado') confirmados++;
          else if (estado === 'cancelado') cancelados++;
          else if (estado === 'asistio') asistidos++;
          else if (estado === 'ausente') ausentes++;
          else if (estado === 'pendiente') pendientes++;
        });
      }

      // Si hay filtros de fecha, intentar obtener turnos del rango
      // Nota: Esto requeriría múltiples llamadas o un endpoint mejorado
      // Por ahora, usamos los datos de hoy como referencia
      if (filtros.fecha_desde || filtros.fecha_hasta) {
        // TODO: Implementar lógica para obtener turnos del rango cuando el endpoint lo soporte
        // Por ahora, mostramos los datos de hoy
        total = turnosHoy;
      } else {
        total = turnosHoy;
      }

      setDatos({
        turnosHoy,
        total,
        confirmados,
        cancelados,
        asistidos,
        ausentes,
        pendientes,
      });
    } catch (err) {
      console.error('Error al cargar estadísticas de consultorios:', err);
      setError('Error al cargar estadísticas de consultorios');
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
            <h1>🩺 Estadísticas de Consultorios</h1>
            <p>Análisis de turnos y consultas médicas externas.</p>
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
            <p>Cargando estadísticas de consultorios...</p>
          </div>
        ) : (
          <>
            {error && <div className={styles.alertError}>{error}</div>}

            {/* KPIs */}
            <div className={styles.estadisticasGrid}>
              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>📅</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.turnosHoy}</h3>
                  <p>Turnos Hoy</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>📊</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.total}</h3>
                  <p>Total Turnos</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>✅</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.confirmados}</h3>
                  <p>Confirmados</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>❌</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.cancelados}</h3>
                  <p>Cancelados</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>✓</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.asistidos}</h3>
                  <p>Asistidos</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>⚠️</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.ausentes}</h3>
                  <p>Ausentes</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>⏳</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.pendientes}</h3>
                  <p>Pendientes</p>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default EstadisticasConsultorios;


