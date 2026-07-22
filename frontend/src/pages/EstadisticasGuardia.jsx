import React, { useState, useEffect } from 'react';
import SidebarEstadistica from '../components/SidebarEstadistica';
import styles from './DashboardMaternidad.module.css';

const EstadisticasGuardia = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    fecha_desde: '',
    fecha_hasta: '',
  });

  const [datos, setDatos] = useState({
    ingresosHoy: 0,
    total: 0,
    pacientesEnEspera: 0,
    signosVitalesPendientes: 0,
    signosVitalesCompletados: 0,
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

      // Estadísticas de guardia
      const guardiaResp = await fetch('/api/enfermeria-guardia/estadisticas', {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Obtener todos los ingresos para filtrar por fecha
      const ingresosResp = await fetch('/api/ingresos-guardia', {
        headers: { Authorization: `Bearer ${token}` },
      });

      let ingresosHoy = 0;
      let total = 0;
      let pacientesEnEspera = 0;
      let signosVitalesPendientes = 0;
      let signosVitalesCompletados = 0;

      if (guardiaResp.ok) {
        const data = await guardiaResp.json();
        ingresosHoy = data.estadisticas?.ingresosHoy || 0;
        total = data.estadisticas?.totalIngresos || 0;
        pacientesEnEspera = data.estadisticas?.pacientesEnEspera || 0;
        signosVitalesPendientes = data.estadisticas?.signosVitalesPendientes || 0;
        signosVitalesCompletados = data.estadisticas?.signosVitalesCompletados || 0;
      }

      // Si hay filtros de fecha, obtener ingresos y filtrar
      if (filtros.fecha_desde || filtros.fecha_hasta) {
        if (ingresosResp.ok) {
          const ingresosData = await ingresosResp.json();
          const ingresos = Array.isArray(ingresosData) ? ingresosData : [];
          
          const ingresosFiltrados = ingresos.filter((ing) => {
            if (!ing.fecha_ingreso) return false;
            const fechaIngreso = new Date(ing.fecha_ingreso).toISOString().split('T')[0];
            if (filtros.fecha_desde && fechaIngreso < filtros.fecha_desde) return false;
            if (filtros.fecha_hasta && fechaIngreso > filtros.fecha_hasta) return false;
            return true;
          });

          total = ingresosFiltrados.length;
          
          // Recalcular pacientes en espera del período filtrado
          pacientesEnEspera = ingresosFiltrados.filter(
            (ing) => (ing.estado || '').toLowerCase() === 'en_espera'
          ).length;
        }
      }

      setDatos({
        ingresosHoy,
        total,
        pacientesEnEspera,
        signosVitalesPendientes,
        signosVitalesCompletados,
      });
    } catch (err) {
      console.error('Error al cargar estadísticas de guardia:', err);
      setError('Error al cargar estadísticas de guardia');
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
            <h1>🚑 Estadísticas de Guardia</h1>
            <p>Análisis de ingresos y atención en guardia médica.</p>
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
            <p>Cargando estadísticas de guardia...</p>
          </div>
        ) : (
          <>
            {error && <div className={styles.alertError}>{error}</div>}

            {/* KPIs */}
            <div className={styles.estadisticasGrid}>
              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>🚑</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.ingresosHoy}</h3>
                  <p>Ingresos Hoy</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>📊</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.total}</h3>
                  <p>Total Ingresos</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>⏳</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.pacientesEnEspera}</h3>
                  <p>Pacientes en Espera</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>📋</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.signosVitalesPendientes}</h3>
                  <p>Signos Vitales Pendientes</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>✅</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.signosVitalesCompletados}</h3>
                  <p>Signos Vitales Completados</p>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default EstadisticasGuardia;

