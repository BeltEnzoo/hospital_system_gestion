import React, { useState, useEffect } from 'react';
import SidebarEstadistica from '../components/SidebarEstadistica';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, StatCard, LoadingSpinner } from '../components/ui';
import DateRangeFilters from '../components/estadistica/DateRangeFilters';

const EstadisticasCirugia = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    fecha_desde: '',
    fecha_hasta: '',
  });

  const [datos, setDatos] = useState({
    cirugiasHoy: 0,
    total: 0,
    programadas: 0,
    realizadas: 0,
    canceladas: 0,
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

      const hoy = new Date().toISOString().split('T')[0];

      // Obtener todas las cirugías (sin filtro de fecha para poder filtrar en el frontend)
      const cirugiasResp = await fetch(`${API}/cirugias`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      let cirugiasHoy = 0;
      let total = 0;
      let programadas = 0;
      let realizadas = 0;
      let canceladas = 0;

      if (cirugiasResp.ok) {
        const data = await cirugiasResp.json();
        let cirugias = Array.isArray(data) ? data : data.data || [];

        // Filtrar por fechas si están definidas
        if (filtros.fecha_desde || filtros.fecha_hasta) {
          cirugias = cirugias.filter((c) => {
            if (!c.fecha_programada) return false;
            const fechaCirugia = new Date(c.fecha_programada).toISOString().split('T')[0];
            if (filtros.fecha_desde && fechaCirugia < filtros.fecha_desde) return false;
            if (filtros.fecha_hasta && fechaCirugia > filtros.fecha_hasta) return false;
            return true;
          });
        }

        total = cirugias.length;

        // Contar cirugías de hoy
        cirugias.forEach((c) => {
          if (c.fecha_programada) {
            const fechaCirugia = new Date(c.fecha_programada).toISOString().split('T')[0];
            if (fechaCirugia === hoy) cirugiasHoy++;
          }

          const estado = (c.estado || '').toLowerCase();
          if (estado === 'programada') programadas++;
          else if (estado === 'realizada') realizadas++;
          else if (estado === 'cancelada') canceladas++;
        });
      }

      setDatos({
        cirugiasHoy,
        total,
        programadas,
        realizadas,
        canceladas,
      });
    } catch (err) {
      console.error('Error al cargar estadísticas de cirugía:', err);
      setError('Error al cargar estadísticas de cirugía');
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
          title="Estadísticas de Cirugía"
          subtitle="Análisis de cirugías programadas y realizadas."
        />

        <DateRangeFilters
          filtros={filtros}
          onChange={handleFiltroChange}
          onClear={limpiarFiltros}
        />

        {error && <p className={layout.errorMessage}>{error}</p>}

        {loading ? (
          <LoadingSpinner message="Cargando estadísticas de cirugía..." />
        ) : (
          <div className={layout.statsGrid}>
            <StatCard icon="🔪" value={datos.cirugiasHoy} label="Cirugías Hoy" />
            <StatCard icon="📊" value={datos.total} label="Total Cirugías" />
            <StatCard icon="📅" value={datos.programadas} label="Programadas" />
            <StatCard icon="✅" value={datos.realizadas} label="Realizadas" />
            <StatCard icon="❌" value={datos.canceladas} label="Canceladas" />
          </div>
        )}
      </div>
    </AppShell>
  );
};

export default EstadisticasCirugia;
