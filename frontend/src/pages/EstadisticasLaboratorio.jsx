import React, { useState, useEffect } from 'react';
import SidebarEstadistica from '../components/SidebarEstadistica';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Card, StatCard, LoadingSpinner } from '../components/ui';
import DateRangeFilters from '../components/estadistica/DateRangeFilters';

const EstadisticasLaboratorio = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    fecha_desde: '',
    fecha_hasta: '',
  });

  const [datos, setDatos] = useState({
    totalOrdenes: 0,
    ordenesPendientes: 0,
    ordenesEnProceso: 0,
    ordenesCompletadas: 0,
    ordenesCanceladas: 0,
    totalTurnos: 0,
    turnosPendientes: 0,
    turnosConfirmados: 0,
    turnosCompletados: 0,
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

      // Obtener estadísticas de turnos de laboratorio
      const hoy = new Date().toISOString().split('T')[0];
      const turnosResp = await fetch(`${API}/laboratorio/estadisticas?fecha=${hoy}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Obtener estadísticas de Órdenes de laboratorio
      const ordenesResp = await fetch(`${API}/ordenes-laboratorio/estadisticas?fecha=${hoy}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      let totalOrdenes = 0;
      let ordenesPendientes = 0;
      let ordenesEnProceso = 0;
      let ordenesCompletadas = 0;
      let ordenesCanceladas = 0;
      let totalTurnos = 0;
      let turnosPendientes = 0;
      let turnosConfirmados = 0;
      let turnosCompletados = 0;

      if (turnosResp.ok) {
        const data = await turnosResp.json();
        const stats = data.estadisticas || {};
        totalTurnos = parseInt(stats.total_turnos || 0);
        turnosPendientes = parseInt(stats.turnos_pendientes || 0);
        turnosConfirmados = parseInt(stats.turnos_confirmados || 0);
        turnosCompletados = parseInt(stats.turnos_completados || 0);
      }

      if (ordenesResp.ok) {
        const data = await ordenesResp.json();
        const stats = data.estadisticas || {};
        totalOrdenes = parseInt(stats.total_ordenes || 0);
        ordenesPendientes = parseInt(stats.ordenes_pendientes || 0);
        ordenesEnProceso = parseInt(stats.ordenes_en_proceso || 0);
        ordenesCompletadas = parseInt(stats.ordenes_completadas || 0);
        ordenesCanceladas = parseInt(stats.ordenes_canceladas || 0);
      }

      // TODO: Implementar filtros de fecha cuando los endpoints los soporten

      setDatos({
        totalOrdenes,
        ordenesPendientes,
        ordenesEnProceso,
        ordenesCompletadas,
        ordenesCanceladas,
        totalTurnos,
        turnosPendientes,
        turnosConfirmados,
        turnosCompletados,
      });
    } catch (err) {
      console.error('Error al cargar estadísticas de laboratorio:', err);
      setError('Error al cargar estadísticas de laboratorio');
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
          title="Estadísticas de Laboratorio"
          subtitle="Análisis de Órdenes y estudios de laboratorio."
        />

        <DateRangeFilters
          filtros={filtros}
          onChange={handleFiltroChange}
          onClear={limpiarFiltros}
        />

        {error && <p className={layout.errorMessage}>{error}</p>}

        {loading ? (
          <LoadingSpinner message="Cargando estadísticas de laboratorio..." />
        ) : (
          <>
            <Card title="Órdenes de Laboratorio">
              <div className={layout.statsGrid}>
                <StatCard icon="🧪" value={datos.totalOrdenes} label="Total Órdenes" />
                <StatCard icon="⏳" value={datos.ordenesPendientes} label="Pendientes" />
                <StatCard icon="🔄" value={datos.ordenesEnProceso} label="En Proceso" />
                <StatCard icon="✅" value={datos.ordenesCompletadas} label="Completadas" />
                <StatCard icon="❌" value={datos.ordenesCanceladas} label="Canceladas" />
              </div>
            </Card>

            <Card title="Turnos de Laboratorio">
              <div className={layout.statsGrid}>
                <StatCard icon="📅" value={datos.totalTurnos} label="Total Turnos" />
                <StatCard icon="⏳" value={datos.turnosPendientes} label="Pendientes" />
                <StatCard icon="✓" value={datos.turnosConfirmados} label="Confirmados" />
                <StatCard icon="✅" value={datos.turnosCompletados} label="Completados" />
              </div>
            </Card>
          </>
        )}
      </div>
    </AppShell>
  );
};

export default EstadisticasLaboratorio;
