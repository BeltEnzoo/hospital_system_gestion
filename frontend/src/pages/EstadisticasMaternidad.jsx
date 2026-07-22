import React, { useState, useEffect } from 'react';
import SidebarEstadistica from '../components/SidebarEstadistica';
import styles from './DashboardMaternidad.module.css';

const EstadisticasMaternidad = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    fecha_desde: '',
    fecha_hasta: '',
  });

  const [datosPartos, setDatosPartos] = useState({
    total: 0,
    vaginal: 0,
    cesarea: 0,
    instrumentado: 0,
    recienNacidos: 0,
  });

  const [datosInternacionesPedia, setDatosInternacionesPedia] = useState({
    total: 0,
    activas: 0,
    altas: 0,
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

      // Construir querystring de fechas
      const params = [];
      if (filtros.fecha_desde) params.push(`fecha_desde=${filtros.fecha_desde}`);
      if (filtros.fecha_hasta) params.push(`fecha_hasta=${filtros.fecha_hasta}`);
      const qs = params.length ? `?${params.join('&')}` : '';

      // Partos (usamos endpoint general con filtros)
      const urlPartos = `/api/maternidad/partos${qs}`;
      console.log('📊 EstadisticasMaternidad - URL de partos:', urlPartos);
      const partosResp = await fetch(urlPartos, {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log('📊 EstadisticasMaternidad - Status respuesta:', partosResp.status, partosResp.statusText);

      // Internaciones pediátricas en maternidad
      const internacionesResp = await fetch(`/api/maternidad/internaciones-pediatricas${qs}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      let total = 0;
      let vaginal = 0;
      let cesarea = 0;
      let instrumentado = 0;
      let recienNacidos = 0;

      if (partosResp.ok) {
        const data = await partosResp.json();
        console.log('📊 EstadisticasMaternidad - Respuesta completa:', data);
        const partos = data.data || data || [];
        console.log('📊 EstadisticasMaternidad - Partos recibidos:', partos.length);
        console.log('📊 EstadisticasMaternidad - Filtros aplicados:', filtros);
        console.log('📊 EstadisticasMaternidad - Primer parto (ejemplo):', partos[0]);
        total = partos.length;
        partos.forEach((p) => {
          const tipo = (p.tipo_parto || '').toLowerCase();
          console.log('📊 Procesando parto:', { id: p.id, tipo, fecha: p.fecha_hora_parto });
          if (tipo === 'vaginal') vaginal++;
          else if (tipo === 'cesarea' || tipo === 'cesárea') cesarea++;
          else if (tipo === 'instrumentado') instrumentado++;
          if (p.total_recien_nacidos) {
            recienNacidos += Number(p.total_recien_nacidos) || 0;
          }
        });
        console.log('📊 EstadisticasMaternidad - Totales calculados:', { total, vaginal, cesarea, instrumentado, recienNacidos });
      } else {
        const errorText = await partosResp.text();
        console.error('❌ Error al obtener partos:', partosResp.status, partosResp.statusText);
        console.error('❌ Respuesta del error:', errorText);
        setError(`Error al cargar partos: ${partosResp.status} ${partosResp.statusText}`);
      }

      let totalInt = 0;
      let activas = 0;
      let altas = 0;

      if (internacionesResp.ok) {
        const data = await internacionesResp.json();
        const ints = data.data || [];
        totalInt = ints.length;
        ints.forEach((i) => {
          const estado = (i.estado || '').toLowerCase();
          if (estado === 'activa') activas++;
          if (estado === 'alta') altas++;
        });
      }

      setDatosPartos({
        total,
        vaginal,
        cesarea,
        instrumentado,
        recienNacidos,
      });

      setDatosInternacionesPedia({
        total: totalInt,
        activas,
        altas,
      });
    } catch (err) {
      console.error('Error al cargar estadísticas de maternidad:', err);
      setError('Error al cargar estadísticas de maternidad');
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
    // Los datos se recargarán automáticamente por el useEffect
  };

  const tasaCesareas =
    datosPartos.total > 0 ? ((datosPartos.cesarea / datosPartos.total) * 100).toFixed(1) : '0.0';

  return (
    <div style={{ display: 'flex' }}>
      <SidebarEstadistica />
      <main
        className={styles.container}
        style={{ background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)' }}
      >
        <div className={styles.header}>
          <div className={styles.headerContent}>
            <h1>🤱 Estadísticas de Maternidad</h1>
            <p>
              Análisis de partos, recién nacidos e internaciones pediátricas en el sector de
              maternidad.
            </p>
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
            <p>Cargando estadísticas de maternidad...</p>
          </div>
        ) : (
          <>
            {error && <div className={styles.alertError}>{error}</div>}

            {/* KPIs de partos */}
            <div className={styles.estadisticasGrid}>
              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>👶</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datosPartos.total}</h3>
                  <p>Partos en el período</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>🤱</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datosPartos.vaginal}</h3>
                  <p>Partos Vaginales</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>✂️</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datosPartos.cesarea}</h3>
                  <p>Cesáreas</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>📈</div>
                <div className={styles.estadisticaContent}>
                  <h3>{tasaCesareas}%</h3>
                  <p>Tasa de Cesáreas</p>
                </div>
              </div>

              <div className={styles.estadisticaCardStats}>
                <div className={styles.estadisticaIconStats}>🍼</div>
                <div className={styles.estadisticaContent}>
                  <h3>{datosPartos.recienNacidos}</h3>
                  <p>Recién Nacidos (totales)</p>
                </div>
              </div>
            </div>

            {/* KPIs de internaciones pediátricas en maternidad */}
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2>Internaciones Pediátricas en Maternidad</h2>
              </div>
              <div className={styles.estadisticasGrid}>
                <div className={styles.estadisticaCardStats}>
                  <div className={styles.estadisticaIconStats}>🏥</div>
                  <div className={styles.estadisticaContent}>
                    <h3>{datosInternacionesPedia.total}</h3>
                    <p>Internaciones en el período</p>
                  </div>
                </div>
                <div className={styles.estadisticaCardStats}>
                  <div className={styles.estadisticaIconStats}>🩺</div>
                  <div className={styles.estadisticaContent}>
                    <h3>{datosInternacionesPedia.activas}</h3>
                    <p>Internaciones Activas</p>
                  </div>
                </div>
                <div className={styles.estadisticaCardStats}>
                  <div className={styles.estadisticaIconStats}>✅</div>
                  <div className={styles.estadisticaContent}>
                    <h3>{datosInternacionesPedia.altas}</h3>
                    <p>Internaciones con Alta</p>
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

export default EstadisticasMaternidad;




