import React, { useState, useEffect } from 'react';
import SidebarEstadistica from '../components/SidebarEstadistica';
import styles from './DashboardMaternidad.module.css';

const EstadisticasHemoterapia = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    fecha_desde: '',
    fecha_hasta: '',
  });

  const [datos, setDatos] = useState({
    totalDonantes: 0,
    donantesActivos: 0,
    donacionesRecientes: 0,
    gruposSanguineos: {},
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

      // Obtener lista de donantes
      const donantesResp = await fetch(`${API}/donantes`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      let totalDonantes = 0;
      let donantesActivos = 0;
      let donacionesRecientes = 0;
      const gruposSanguineos = {};

      if (donantesResp.ok) {
        const donantes = await donantesResp.json();
        const donantesArray = Array.isArray(donantes) ? donantes : donantes.data || [];
        
        totalDonantes = donantesArray.length;

        // Filtrar por fechas si están definidas
        let donantesFiltrados = donantesArray;
        if (filtros.fecha_desde || filtros.fecha_hasta) {
          donantesFiltrados = donantesArray.filter((d) => {
            if (!d.fecha_ultima_donacion) return false;
            const fechaDonacion = new Date(d.fecha_ultima_donacion).toISOString().split('T')[0];
            if (filtros.fecha_desde && fechaDonacion < filtros.fecha_desde) return false;
            if (filtros.fecha_hasta && fechaDonacion > filtros.fecha_hasta) return false;
            return true;
          });
        }

        // Contar donantes activos (con donación reciente en los últimos 6 meses)
        const seisMesesAtras = new Date();
        seisMesesAtras.setMonth(seisMesesAtras.getMonth() - 6);
        const fechaSeisMeses = seisMesesAtras.toISOString().split('T')[0];

        donantesFiltrados.forEach((donante) => {
          // Contar por grupo sanguíneo
          const grupo = donante.grupo_sanguineo || 'Desconocido';
          gruposSanguineos[grupo] = (gruposSanguineos[grupo] || 0) + 1;

          // Donantes activos (con donación en últimos 6 meses)
          if (donante.fecha_ultima_donacion) {
            const fechaDonacion = new Date(donante.fecha_ultima_donacion).toISOString().split('T')[0];
            if (fechaDonacion >= fechaSeisMeses) {
              donantesActivos++;
            }
          }

          // Donaciones recientes (en el período filtrado o últimos 30 días)
          if (donante.fecha_ultima_donacion) {
            const fechaDonacion = new Date(donante.fecha_ultima_donacion).toISOString().split('T')[0];
            const treintaDiasAtras = new Date();
            treintaDiasAtras.setDate(treintaDiasAtras.getDate() - 30);
            const fechaTreintaDias = treintaDiasAtras.toISOString().split('T')[0];
            
            if (fechaDonacion >= fechaTreintaDias) {
              donacionesRecientes++;
            }
          }
        });
      }

      // TODO: Para transfusiones, necesitaríamos un endpoint específico o tabla de transfusiones

      setDatos({
        totalDonantes,
        donantesActivos,
        donacionesRecientes,
        gruposSanguineos,
      });
    } catch (err) {
      console.error('Error al cargar estadísticas de hemoterapia:', err);
      setError('Error al cargar estadísticas de hemoterapia');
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
            <h1>🩸 Estadísticas de Hemoterapia</h1>
            <p>Análisis de donaciones y transfusiones de sangre.</p>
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
            <p>Cargando estadísticas de hemoterapia...</p>
          </div>
        ) : (
          <>
            {error && <div className={styles.alertError}>{error}</div>}

            {/* KPIs */}
            <div className={styles.estadisticasGrid}>
              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>🩸</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.totalDonantes}</h3>
                  <p>Total Donantes</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>✅</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.donantesActivos}</h3>
                  <p>Donantes Activos (6 meses)</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>❤️</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datos.donacionesRecientes}</h3>
                  <p>Donaciones Recientes (30 días)</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>📊</div>
                <div className={styles.estadisticaContent}>
                  <h3>{Object.keys(datos.gruposSanguineos).length}</h3>
                  <p>Grupos Sanguíneos</p>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default EstadisticasHemoterapia;


