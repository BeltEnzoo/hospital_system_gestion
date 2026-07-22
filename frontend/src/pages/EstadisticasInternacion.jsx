import React, { useState, useEffect } from 'react';
import SidebarEstadistica from '../components/SidebarEstadistica';
import styles from './DashboardMaternidad.module.css';

const EstadisticasInternacion = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    fecha_desde: '',
    fecha_hasta: '',
  });

  const [datos, setDatos] = useState({
    total: 0,
    activas: 0,
    altas: 0,
    transferidas: 0,
    ingresosHoy: 0,
    promedioDias: 0,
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

      // Obtener todas las internaciones
      const intResp = await fetch(`${API}/internaciones`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      let total = 0;
      let activas = 0;
      let altas = 0;
      let transferidas = 0;
      let ingresosHoy = 0;
      let totalDias = 0;
      let internacionesConAlta = 0;

      if (intResp.ok) {
        const data = await intResp.json();
        const internaciones = Array.isArray(data) ? data : data.data || [];
        
        // Filtrar por fechas si están definidas
        let internacionesFiltradas = internaciones;
        if (filtros.fecha_desde || filtros.fecha_hasta) {
          internacionesFiltradas = internaciones.filter((i) => {
            if (!i.fecha_ingreso) return false;
            const fechaIngreso = new Date(i.fecha_ingreso).toISOString().split('T')[0];
            if (filtros.fecha_desde && fechaIngreso < filtros.fecha_desde) return false;
            if (filtros.fecha_hasta && fechaIngreso > filtros.fecha_hasta) return false;
            return true;
          });
        }

        total = internacionesFiltradas.length;
        const hoy = new Date().toISOString().split('T')[0];

        internacionesFiltradas.forEach((i) => {
          const estado = (i.estado || '').toLowerCase();
          if (estado === 'activa') activas++;
          else if (estado === 'alta') altas++;
          else if (estado === 'transferida') transferidas++;

          // Ingresos de hoy
          if (i.fecha_ingreso) {
            const fechaIngreso = new Date(i.fecha_ingreso).toISOString().split('T')[0];
            if (fechaIngreso === hoy) ingresosHoy++;
          }

          // Calcular promedio de días de internación (solo para las que tienen alta)
          if (estado === 'alta' && i.fecha_ingreso && i.fecha_alta) {
            const ingreso = new Date(i.fecha_ingreso);
            const alta = new Date(i.fecha_alta);
            const dias = Math.ceil((alta - ingreso) / (1000 * 60 * 60 * 24));
            if (dias > 0) {
              totalDias += dias;
              internacionesConAlta++;
            }
          }
        });
      }

      const promedioDias = internacionesConAlta > 0 ? Math.round(totalDias / internacionesConAlta) : 0;

      setDatos({
        total,
        activas,
        altas,
        transferidas,
        ingresosHoy,
        promedioDias,
      });
    } catch (err) {
      console.error('Error al cargar estadísticas de internación:', err);
      setError('Error al cargar estadísticas de internación');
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
            <h1>🏥 Estadísticas de Internación</h1>
            <p>Análisis de internaciones generales del hospital.</p>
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
            <p>Cargando estadísticas de internación...</p>
          </div>
        ) : (
          <>
            {error && <div className={styles.alertError}>{error}</div>}

            {/* KPIs */}
            <div className={styles.estadisticasGrid}>
              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>🏥</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.total}</h3>
                  <p>Total Internaciones</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>🩺</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.activas}</h3>
                  <p>Internaciones Activas</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>✅</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.altas}</h3>
                  <p>Altas</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>🚑</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.transferidas}</h3>
                  <p>Transferidas</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>📅</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.ingresosHoy}</h3>
                  <p>Ingresos Hoy</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>📊</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.promedioDias}</h3>
                  <p>Promedio Días Internación</p>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default EstadisticasInternacion;


