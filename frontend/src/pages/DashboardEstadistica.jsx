import React, { useState, useEffect, useCallback } from 'react';
import SidebarEstadistica from '../components/SidebarEstadistica';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, StatCard, Button, LoadingSpinner } from '../components/ui';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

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

  const cargarDatos = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      const hoy = new Date().toISOString().split('T')[0];

      const [
        partosResp,
        pedResp,
        intResp,
        guardiaResp,
        utiResp,
        cirugiasResp,
        turnosResp,
      ] = await Promise.all([
        fetch(`${API}/maternidad/partos/activos`, { headers }),
        fetch(`${API}/maternidad/internaciones-pediatricas/activas`, { headers }),
        fetch(`${API}/internaciones?estado=Activa`, { headers }),
        fetch(`${API}/enfermeria-guardia/estadisticas`, { headers }),
        fetch(`${API}/ingreso-uti/pacientes-activos`, { headers }),
        fetch(`${API}/cirugias?fecha=${hoy}`, { headers }),
        fetch(`${API}/turnos/admin?fecha=${hoy}`, { headers }),
      ]);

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
        internacionesGeneralesActivas = Array.isArray(data) ? data.length : 0;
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
        cirugiasHoy = Array.isArray(data) ? data.length : 0;
      }

      if (turnosResp.ok) {
        const data = await turnosResp.json();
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
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  return (
    <AppShell sidebar={<SidebarEstadistica />}>
      <div className={layout.container}>
        <PageHeader
          title="Dashboard de Estadísticas"
          subtitle="Visión general rápida del estado del hospital"
          actions={
            <Button type="button" variant="secondary" onClick={cargarDatos} disabled={loading}>
              Actualizar
            </Button>
          }
        />

        {error && <p className={layout.errorMessage}>{error}</p>}

        {loading ? (
          <LoadingSpinner message="Cargando dashboard de estadísticas..." />
        ) : (
          <div className={layout.statsGrid}>
            <StatCard icon="🤱" value={kpi.partosHoy} label="Partos hoy" />
            <StatCard
              icon="👶"
              value={kpi.internacionesPediaActivas}
              label="Internaciones pediátricas activas"
            />
            <StatCard
              icon="🏥"
              value={kpi.internacionesGeneralesActivas}
              label="Internaciones generales activas"
            />
            <StatCard icon="🚑" value={kpi.ingresosGuardiaHoy} label="Ingresos por guardia hoy" />
            <StatCard icon="🧪" value={kpi.pacientesUtiHoy} label="Pacientes en UTI hoy" />
            <StatCard icon="🩺" value={kpi.turnosMedicosHoy} label="Turnos médicos hoy" />
            <StatCard icon="🔪" value={kpi.cirugiasHoy} label="Cirugías hoy" />
          </div>
        )}
      </div>
    </AppShell>
  );
};

export default DashboardEstadistica;
