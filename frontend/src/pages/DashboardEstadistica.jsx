import React, { useState, useEffect } from 'react';
import SidebarEstadistica from '../components/SidebarEstadistica';
import styles from './DashboardMaternidad.module.css';

const DashboardEstadistica = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [kpi, setKpi] = useState({
    partosHoy: 0,
    internacionesPediaActivas: 0,
    internacionesGeneralesActivas: 0,
    ingresosGuardiaHoy: 0,
    pacientesUtiHoy: 0,
    cirugiasHoy: 0,
    turnosMedicosHoy: 0,
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');

      // Partos activos (maternidad) para contar los de hoy
      const partosResp = await fetch('/api/maternidad/partos/activos', {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Internaciones pediátricas activas
      const pedResp = await fetch('/api/maternidad/internaciones-pediatricas/activas', {
        headers: { Authorization: `Bearer ${token}` },
      });

      const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

      // Internaciones generales activas
      const intResp = await fetch(`${API}/internaciones?estado=Activa`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Estadísticas de guardia (ingresos)
      const guardiaResp = await fetch('/api/enfermeria-guardia/estadisticas', {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Pacientes UTI activos
      const utiResp = await fetch(`${API}/ingreso-uti/pacientes-activos`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const hoy = new Date().toISOString().split('T')[0];

      // Cirugías de hoy (todas las cirugías con fecha_programada = hoy)
      const cirugiasResp = await fetch(`${API}/cirugias?fecha=${hoy}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Turnos médicos hoy (turnos de consultorios externos)
      const turnosResp = await fetch(`${API}/turnos/admin?fecha=${hoy}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      let partosHoy = 0;
      let internacionesPediaActivas = 0;
      let internacionesGeneralesActivas = 0;
      let ingresosGuardiaHoy = 0;
      let pacientesUtiHoy = 0;
      let cirugiasHoy = 0;
      let turnosMedicosHoy = 0;

      if (partosResp.ok) {
        const data = await partosResp.json();
        const partos = data.data || [];
        partosHoy = partos.filter((p) => {
          const fecha = new Date(p.fecha_hora_parto).toISOString().split('T')[0];
          return fecha === hoy;
        }).length;
      }

      if (pedResp.ok) {
        const data = await pedResp.json();
        internacionesPediaActivas = (data.data || []).length;
      }

      if (intResp.ok) {
        const data = await intResp.json();
        internacionesGeneralesActivas = data.length || 0;
      }

      if (guardiaResp.ok) {
        const data = await guardiaResp.json();
        ingresosGuardiaHoy = data.estadisticas?.ingresosHoy || 0;
      }

      if (utiResp.ok) {
        const data = await utiResp.json();
        pacientesUtiHoy = data.data ? data.data.length : 0;
      }

      if (cirugiasResp.ok) {
        const data = await cirugiasResp.json();
        // Si se quisiera, podríamos filtrar por estado <> 'cancelada', pero por ahora contamos todas
        cirugiasHoy = Array.isArray(data) ? data.length : 0;
      }

      if (turnosResp.ok) {
        const data = await turnosResp.json();
        // Contamos todos los turnos del día independientemente del estado
        turnosMedicosHoy = Array.isArray(data) ? data.length : 0;
      }

      setKpi({
        partosHoy,
        internacionesPediaActivas,
        internacionesGeneralesActivas,
        ingresosGuardiaHoy,
        pacientesUtiHoy,
        cirugiasHoy,
        turnosMedicosHoy,
      });
    } catch (err) {
      console.error('Error al cargar estadísticas generales:', err);
      setError('Error al cargar estadísticas generales');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex' }}>
        <SidebarEstadistica />
        <div
          className={styles.container}
          style={{ background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)' }}
        >
          <div className={styles.loading}>
            <div className={styles.spinner}></div>
            <p>Cargando dashboard de estadísticas...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex' }}>
      <SidebarEstadistica />
      <main
        className={styles.container}
        style={{ background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)' }}
      >
        <div className={styles.header}>
          <div className={styles.headerContent}>
            <h1>📊 Dashboard de Estadísticas</h1>
            <p>Visión general rápida del estado del hospital.</p>
          </div>
        </div>

        <div className={styles.estadisticasGrid}>
          <div className={styles.estadisticaCardStats}>
            <div className={styles.estadisticaIconStats}>🤱</div>
            <div className={styles.estadisticaContent}>
              <h3>{kpi.partosHoy}</h3>
              <p>Partos Hoy</p>
            </div>
          </div>

          <div className={styles.estadisticaCardStats}>
            <div className={styles.estadisticaIconStats}>👶</div>
            <div className={styles.estadisticaContent}>
              <h3>{kpi.internacionesPediaActivas}</h3>
              <p>Internaciones Pediátricas Activas</p>
            </div>
          </div>

          <div className={styles.estadisticaCardStats}>
            <div className={styles.estadisticaIconStats}>🏥</div>
            <div className={styles.estadisticaContent}>
              <h3>{kpi.internacionesGeneralesActivas}</h3>
              <p>Internaciones Generales Activas</p>
            </div>
          </div>

          <div className={styles.estadisticaCardStats}>
            <div className={styles.estadisticaIconStats}>🚑</div>
            <div className={styles.estadisticaContent}>
              <h3>{kpi.ingresosGuardiaHoy}</h3>
              <p>Ingresos por Guardia Hoy</p>
            </div>
          </div>

          <div className={styles.estadisticaCardStats}>
            <div className={styles.estadisticaIconStats}>🧪</div>
            <div className={styles.estadisticaContent}>
              <h3>{kpi.pacientesUtiHoy}</h3>
              <p>Pacientes en UTI Hoy</p>
            </div>
          </div>

          <div className={styles.estadisticaCardStats}>
            <div className={styles.estadisticaIconStats}>🩺</div>
            <div className={styles.estadisticaContent}>
              <h3>{kpi.turnosMedicosHoy}</h3>
              <p>Turnos Médicos Hoy</p>
            </div>
          </div>

          <div className={styles.estadisticaCardStats}>
            <div className={styles.estadisticaIconStats}>🔪</div>
            <div className={styles.estadisticaContent}>
              <h3>{kpi.cirugiasHoy}</h3>
              <p>Cirugías Hoy</p>
            </div>
          </div>
        </div>

        {error && <div className={styles.alertError}>{error}</div>}
      </main>
    </div>
  );
};

export default DashboardEstadistica;



