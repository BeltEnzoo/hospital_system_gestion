import React, { useState, useEffect } from 'react';
import SidebarEstadistica from '../components/SidebarEstadistica';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, StatCard, LoadingSpinner } from '../components/ui';
import DateRangeFilters from '../components/estadistica/DateRangeFilters';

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
    <AppShell sidebar={<SidebarEstadistica />}>
      <div className={layout.container}>
        <PageHeader
          title="Estadísticas de Guardia"
          subtitle="Análisis de ingresos y atención en guardia médica."
        />

        <DateRangeFilters
          filtros={filtros}
          onChange={handleFiltroChange}
          onClear={limpiarFiltros}
        />

        {error && <p className={layout.errorMessage}>{error}</p>}

        {loading ? (
          <LoadingSpinner message="Cargando estadísticas de guardia..." />
        ) : (
          <div className={layout.statsGrid}>
            <StatCard icon="🚑" value={datos.ingresosHoy} label="Ingresos Hoy" />
            <StatCard icon="📊" value={datos.total} label="Total Ingresos" />
            <StatCard icon="⏳" value={datos.pacientesEnEspera} label="Pacientes en Espera" />
            <StatCard
              icon="📋"
              value={datos.signosVitalesPendientes}
              label="Signos Vitales Pendientes"
            />
            <StatCard
              icon="✅"
              value={datos.signosVitalesCompletados}
              label="Signos Vitales Completados"
            />
          </div>
        )}
      </div>
    </AppShell>
  );
};

export default EstadisticasGuardia;
