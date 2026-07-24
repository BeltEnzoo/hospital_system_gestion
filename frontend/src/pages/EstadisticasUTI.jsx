import React, { useState, useEffect } from 'react';
import SidebarEstadistica from '../components/SidebarEstadistica';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, StatCard, LoadingSpinner } from '../components/ui';
import DateRangeFilters from '../components/estadistica/DateRangeFilters';

const EstadisticasUTI = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    fecha_desde: '',
    fecha_hasta: '',
  });

  const [datos, setDatos] = useState({
    activos: 0,
    total: 0,
    altas: 0,
    ingresosHoy: 0,
    camasOcupadas: 0,
    camasDisponibles: 0,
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

      // Pacientes UTI activos
      const activosResp = await fetch(`${API}/ingreso-uti/pacientes-activos`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Estado de camas UTI
      const camasResp = await fetch(`${API}/ingreso-uti/estado-camas`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      let activos = 0;
      let total = 0;
      let altas = 0;
      let ingresosHoy = 0;
      let camasOcupadas = 0;
      let camasDisponibles = 0;

      if (activosResp.ok) {
        const data = await activosResp.json();
        const pacientes = data.data || [];
        activos = pacientes.length;

        // Contar ingresos de hoy
        const hoy = new Date().toISOString().split('T')[0];
        pacientes.forEach((p) => {
          if (p.fecha_ingreso) {
            const fechaIngreso = new Date(p.fecha_ingreso).toISOString().split('T')[0];
            if (fechaIngreso === hoy) ingresosHoy++;
          }
        });
      }

      if (camasResp.ok) {
        const camasData = await camasResp.json();
        const camas = camasData.data || camasData || [];
        camasOcupadas = camas.filter((c) => c.estado === 'ocupada').length;
        camasDisponibles = camas.filter((c) => c.estado === 'disponible').length;
      }

      // Para totales y altas con filtros, necesitaríamos un endpoint de historial
      // Por ahora, usamos los activos como referencia
      total = activos;

      setDatos({
        activos,
        total,
        altas,
        ingresosHoy,
        camasOcupadas,
        camasDisponibles,
      });
    } catch (err) {
      console.error('Error al cargar estadísticas de UTI:', err);
      setError('Error al cargar estadísticas de UTI');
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
          title="Estadísticas de UTI"
          subtitle="Análisis de ingresos y pacientes en terapia intensiva."
        />

        <DateRangeFilters
          filtros={filtros}
          onChange={handleFiltroChange}
          onClear={limpiarFiltros}
        />

        {error && <p className={layout.errorMessage}>{error}</p>}

        {loading ? (
          <LoadingSpinner message="Cargando estadísticas de UTI..." />
        ) : (
          <div className={layout.statsGrid}>
            <StatCard icon="🩺" value={datos.activos} label="Pacientes Activos" />
            <StatCard icon="📊" value={datos.total} label="Total Ingresos" />
            <StatCard icon="✅" value={datos.altas} label="Altas" />
            <StatCard icon="📅" value={datos.ingresosHoy} label="Ingresos Hoy" />
            <StatCard icon="🛏️" value={datos.camasOcupadas} label="Camas Ocupadas" />
            <StatCard icon="🆓" value={datos.camasDisponibles} label="Camas Disponibles" />
          </div>
        )}
      </div>
    </AppShell>
  );
};

export default EstadisticasUTI;
