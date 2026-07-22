import React, { useState, useEffect } from 'react';
import SidebarEstadistica from '../components/SidebarEstadistica';
import styles from './DashboardMaternidad.module.css';

const EstadisticasUTI = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    fecha_desde: '',
    fecha_hasta: '',
  });

  const [datos, setDatos] = useState({
    activos: 0,
    total: 0,
    altas: 0,
    ingresosHoy: 0,
    camasOcupadas: 0,
    camasDisponibles: 0,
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

      // Pacientes UTI activos
      const activosResp = await fetch(`${API}/ingreso-uti/pacientes-activos`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Estado de camas UTI
      const camasResp = await fetch(`${API}/ingreso-uti/estado-camas`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      let activos = 0;
      let total = 0;
      let altas = 0;
      let ingresosHoy = 0;
      let camasOcupadas = 0;
      let camasDisponibles = 0;

      if (activosResp.ok) {
        const data = await activosResp.json();
        const pacientes = data.data || [];
        activos = pacientes.length;

        // Contar ingresos de hoy
        const hoy = new Date().toISOString().split('T')[0];
        pacientes.forEach((p) => {
          if (p.fecha_ingreso) {
            const fechaIngreso = new Date(p.fecha_ingreso).toISOString().split('T')[0];
            if (fechaIngreso === hoy) ingresosHoy++;
          }
        });
      }

      if (camasResp.ok) {
        const camasData = await camasResp.json();
        const camas = camasData.data || camasData || [];
        camasOcupadas = camas.filter((c) => c.estado === 'ocupada').length;
        camasDisponibles = camas.filter((c) => c.estado === 'disponible').length;
      }

      // Para totales y altas con filtros, necesitaríamos un endpoint de historial
      // Por ahora, usamos los activos como referencia
      total = activos;

      setDatos({
        activos,
        total,
        altas,
        ingresosHoy,
        camasOcupadas,
        camasDisponibles,
      });
    } catch (err) {
      console.error('Error al cargar estadísticas de UTI:', err);
      setError('Error al cargar estadísticas de UTI');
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
            <h1>🧪 Estadísticas de UTI</h1>
            <p>Análisis de ingresos y pacientes en terapia intensiva.</p>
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
            <p>Cargando estadísticas de UTI...</p>
          </div>
        ) : (
          <>
            {error && <div className={styles.alertError}>{error}</div>}

            {/* KPIs */}
            <div className={styles.estadisticasGrid}>
              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>🩺</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.activos}</h3>
                  <p>Pacientes Activos</p>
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
                <div className={styles.estadisticaIconStats}>✅</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.altas}</h3>
                  <p>Altas</p>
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
                <div className={styles.estadisticaIconStats}>🛏️</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.camasOcupadas}</h3>
                  <p>Camas Ocupadas</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>🆓</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.camasDisponibles}</h3>
                  <p>Camas Disponibles</p>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default EstadisticasUTI;


