import React, { useState, useEffect } from 'react';
import SidebarEstadistica from '../components/SidebarEstadistica';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, StatCard, LoadingSpinner } from '../components/ui';
import DateRangeFilters from '../components/estadistica/DateRangeFilters';

const EstadisticasInternacion = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    fecha_desde: '',
    fecha_hasta: '',
  });

  const [datos, setDatos] = useState({
    total: 0,
    activas: 0,
    altas: 0,
    transferidas: 0,
    ingresosHoy: 0,
    promedioDias: 0,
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

      // Obtener todas las internaciones
      const intResp = await fetch(`${API}/internaciones`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      let total = 0;
      let activas = 0;
      let altas = 0;
      let transferidas = 0;
      let ingresosHoy = 0;
      let totalDias = 0;
      let internacionesConAlta = 0;

      if (intResp.ok) {
        const data = await intResp.json();
        const internaciones = Array.isArray(data) ? data : data.data || [];

        // Filtrar por fechas si están definidas
        let internacionesFiltradas = internaciones;
        if (filtros.fecha_desde || filtros.fecha_hasta) {
          internacionesFiltradas = internaciones.filter((i) => {
            if (!i.fecha_ingreso) return false;
            const fechaIngreso = new Date(i.fecha_ingreso).toISOString().split('T')[0];
            if (filtros.fecha_desde && fechaIngreso < filtros.fecha_desde) return false;
            if (filtros.fecha_hasta && fechaIngreso > filtros.fecha_hasta) return false;
            return true;
          });
        }

        total = internacionesFiltradas.length;
        const hoy = new Date().toISOString().split('T')[0];

        internacionesFiltradas.forEach((i) => {
          const estado = (i.estado || '').toLowerCase();
          if (estado === 'activa') activas++;
          else if (estado === 'alta') altas++;
          else if (estado === 'transferida') transferidas++;

          // Ingresos de hoy
          if (i.fecha_ingreso) {
            const fechaIngreso = new Date(i.fecha_ingreso).toISOString().split('T')[0];
            if (fechaIngreso === hoy) ingresosHoy++;
          }

          // Calcular promedio de días de internación (solo para las que tienen alta)
          if (estado === 'alta' && i.fecha_ingreso && i.fecha_alta) {
            const ingreso = new Date(i.fecha_ingreso);
            const alta = new Date(i.fecha_alta);
            const dias = Math.ceil((alta - ingreso) / (1000 * 60 * 60 * 24));
            if (dias > 0) {
              totalDias += dias;
              internacionesConAlta++;
            }
          }
        });
      }

      const promedioDias = internacionesConAlta > 0 ? Math.round(totalDias / internacionesConAlta) : 0;

      setDatos({
        total,
        activas,
        altas,
        transferidas,
        ingresosHoy,
        promedioDias,
      });
    } catch (err) {
      console.error('Error al cargar estadísticas de internación:', err);
      setError('Error al cargar estadísticas de internación');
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
          title="Estadísticas de Internación"
          subtitle="Análisis de internaciones generales del hospital."
        />

        <DateRangeFilters
          filtros={filtros}
          onChange={handleFiltroChange}
          onClear={limpiarFiltros}
        />

        {error && <p className={layout.errorMessage}>{error}</p>}

        {loading ? (
          <LoadingSpinner message="Cargando estadísticas de internación..." />
        ) : (
          <div className={layout.statsGrid}>
            <StatCard icon="🏥" value={datos.total} label="Total Internaciones" />
            <StatCard icon="🩺" value={datos.activas} label="Internaciones Activas" />
            <StatCard icon="✅" value={datos.altas} label="Altas" />
            <StatCard icon="🚑" value={datos.transferidas} label="Transferidas" />
            <StatCard icon="📅" value={datos.ingresosHoy} label="Ingresos Hoy" />
            <StatCard icon="📊" value={datos.promedioDias} label="Promedio Días Internación" />
          </div>
        )}
      </div>
    </AppShell>
  );
};

export default EstadisticasInternacion;
