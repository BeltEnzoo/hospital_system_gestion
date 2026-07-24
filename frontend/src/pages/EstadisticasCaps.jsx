import React, { useState, useEffect } from 'react';
import SidebarEstadistica from '../components/SidebarEstadistica';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, StatCard, LoadingSpinner } from '../components/ui';
import DateRangeFilters from '../components/estadistica/DateRangeFilters';

const EstadisticasCaps = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    fecha_desde: '',
    fecha_hasta: '',
  });

  const [datos, setDatos] = useState({
    totalCaps: 0,
    capsActivos: 0,
    totalEspecialidades: 0,
    totalProfesionales: 0,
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

      // Obtener lista de CAPS
      const capsResp = await fetch(`${API}/caps`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      let totalCaps = 0;
      let capsActivos = 0;
      let totalEspecialidades = 0;
      let totalProfesionales = 0;

      if (capsResp.ok) {
        const data = await capsResp.json();
        const caps = data.data || [];

        totalCaps = caps.length;
        capsActivos = caps.filter((cap) => cap.estado === 'activo').length;
        totalEspecialidades = caps.reduce((sum, cap) => sum + (cap.total_especialidades || 0), 0);
        totalProfesionales = caps.reduce((sum, cap) => sum + (cap.total_profesionales || 0), 0);
      }

      // TODO: Para consultas médicas con filtros de fecha, necesitaríamos un endpoint específico
      // Por ahora, mostramos estadísticas básicas de CAPS

      setDatos({
        totalCaps,
        capsActivos,
        totalEspecialidades,
        totalProfesionales,
      });
    } catch (err) {
      console.error('Error al cargar estadísticas de CAPS:', err);
      setError('Error al cargar estadísticas de CAPS');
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
          title="Estadísticas de CAPS"
          subtitle="Análisis de consultas y atención en Centros de Atención Primaria de la Salud."
        />

        <DateRangeFilters
          filtros={filtros}
          onChange={handleFiltroChange}
          onClear={limpiarFiltros}
        />

        {error && <p className={layout.errorMessage}>{error}</p>}

        {loading ? (
          <LoadingSpinner message="Cargando estadísticas de CAPS..." />
        ) : (
          <div className={layout.statsGrid}>
            <StatCard icon="🏡" value={datos.totalCaps} label="Total CAPS" />
            <StatCard icon="✅" value={datos.capsActivos} label="CAPS Activos" />
            <StatCard icon="🩺" value={datos.totalEspecialidades} label="Total Especialidades" />
            <StatCard icon="👨‍⚕️" value={datos.totalProfesionales} label="Total Profesionales" />
          </div>
        )}
      </div>
    </AppShell>
  );
};

export default EstadisticasCaps;
