import React, { useState, useEffect } from 'react';
import SidebarEstadistica from '../components/SidebarEstadistica';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, StatCard, LoadingSpinner } from '../components/ui';
import DateRangeFilters from '../components/estadistica/DateRangeFilters';

const EstadisticasConsultorios = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    fecha_desde: '',
    fecha_hasta: '',
  });

  const [datos, setDatos] = useState({
    turnosHoy: 0,
    total: 0,
    confirmados: 0,
    cancelados: 0,
    asistidos: 0,
    ausentes: 0,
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

      const hoy = new Date().toISOString().split('T')[0];

      // Obtener turnos de hoy primero
      const turnosHoyResp = await fetch(`${API}/turnos/admin?fecha=${hoy}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Para obtener totales con filtros, necesitamos obtener todos los turnos y filtrar
      // Nota: El endpoint /admin solo acepta fecha específica, así que obtendremos turnos día por día
      // o usaremos un rango si está disponible
      let turnosHoy = 0;
      let total = 0;
      let confirmados = 0;
      let cancelados = 0;
      let asistidos = 0;
      let ausentes = 0;
      let pendientes = 0;

      if (turnosHoyResp.ok) {
        const data = await turnosHoyResp.json();
        const turnos = Array.isArray(data) ? data : data.data || [];
        turnosHoy = turnos.length;
        turnos.forEach((t) => {
          const estado = (t.estado || '').toLowerCase();
          if (estado === 'confirmado') confirmados++;
          else if (estado === 'cancelado') cancelados++;
          else if (estado === 'asistio') asistidos++;
          else if (estado === 'ausente') ausentes++;
          else if (estado === 'pendiente') pendientes++;
        });
      }

      // Si hay filtros de fecha, intentar obtener turnos del rango
      // Nota: Esto requeriría múltiples llamadas o un endpoint mejorado
      // Por ahora, usamos los datos de hoy como referencia
      if (filtros.fecha_desde || filtros.fecha_hasta) {
        // TODO: Implementar lógica para obtener turnos del rango cuando el endpoint lo soporte
        // Por ahora, mostramos los datos de hoy
        total = turnosHoy;
      } else {
        total = turnosHoy;
      }

      setDatos({
        turnosHoy,
        total,
        confirmados,
        cancelados,
        asistidos,
        ausentes,
        pendientes,
      });
    } catch (err) {
      console.error('Error al cargar estadísticas de consultorios:', err);
      setError('Error al cargar estadísticas de consultorios');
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
          title="Estadísticas de Consultorios"
          subtitle="Análisis de turnos y consultas médicas externas."
        />

        <DateRangeFilters
          filtros={filtros}
          onChange={handleFiltroChange}
          onClear={limpiarFiltros}
        />

        {error && <p className={layout.errorMessage}>{error}</p>}

        {loading ? (
          <LoadingSpinner message="Cargando estadísticas de consultorios..." />
        ) : (
          <div className={layout.statsGrid}>
            <StatCard icon="📅" value={datos.turnosHoy} label="Turnos Hoy" />
            <StatCard icon="📊" value={datos.total} label="Total Turnos" />
            <StatCard icon="✅" value={datos.confirmados} label="Confirmados" />
            <StatCard icon="❌" value={datos.cancelados} label="Cancelados" />
            <StatCard icon="✓" value={datos.asistidos} label="Asistidos" />
            <StatCard icon="⚠️" value={datos.ausentes} label="Ausentes" />
            <StatCard icon="⏳" value={datos.pendientes} label="Pendientes" />
          </div>
        )}
      </div>
    </AppShell>
  );
};

export default EstadisticasConsultorios;
