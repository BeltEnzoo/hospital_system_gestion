import React, { useState, useEffect } from 'react';
import SidebarEstadistica from '../components/SidebarEstadistica';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, StatCard, LoadingSpinner } from '../components/ui';
import DateRangeFilters from '../components/estadistica/DateRangeFilters';

const EstadisticasVacunacion = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    fecha_desde: '',
    fecha_hasta: '',
  });

  const [datos, setDatos] = useState({
    total: 0,
    hoy: 0,
    aplicadasHoy: 0,
    stockBajo: 0,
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

      // Obtener estadísticas de vacunación
      const estadisticasResp = await fetch(`${API}/vacunacion/estadisticas`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Obtener historial de vacunas para calcular totales con filtros
      // Nota: Necesitaríamos un endpoint que acepte filtros de fecha
      let total = 0;
      let hoy = 0;
      let aplicadasHoy = 0;
      let stockBajo = 0;
      let pendientes = 0;

      if (estadisticasResp.ok) {
        const data = await estadisticasResp.json();
        aplicadasHoy = data.aplicadasHoy || 0;
        stockBajo = data.stockBajo || 0;
        pendientes = data.pendientes || 0;
        hoy = aplicadasHoy;
      }

      // TODO: Si hay filtros de fecha, necesitaríamos un endpoint que los soporte
      // Por ahora, mostramos las estadísticas del día actual
      total = aplicadasHoy;

      setDatos({
        total,
        hoy,
        aplicadasHoy,
        stockBajo,
        pendientes,
      });
    } catch (err) {
      console.error('Error al cargar estadísticas de vacunación:', err);
      setError('Error al cargar estadísticas de vacunación');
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
          title="Estadísticas de Vacunación"
          subtitle="Análisis de vacunaciones realizadas en el hospital."
        />

        <DateRangeFilters
          filtros={filtros}
          onChange={handleFiltroChange}
          onClear={limpiarFiltros}
        />

        {error && <p className={layout.errorMessage}>{error}</p>}

        {loading ? (
          <LoadingSpinner message="Cargando estadísticas de vacunación..." />
        ) : (
          <div className={layout.statsGrid}>
            <StatCard icon="💉" value={datos.total} label="Total Vacunaciones" />
            <StatCard icon="📅" value={datos.aplicadasHoy} label="Vacunaciones Hoy" />
            <StatCard icon="⏳" value={datos.pendientes} label="Pendientes" />
            <StatCard icon="⚠️" value={datos.stockBajo} label="Stock Bajo" />
          </div>
        )}
      </div>
    </AppShell>
  );
};

export default EstadisticasVacunacion;
