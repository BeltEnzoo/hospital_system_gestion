import React, { useState, useEffect } from 'react';
import SidebarEstadistica from '../components/SidebarEstadistica';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, StatCard, LoadingSpinner } from '../components/ui';
import DateRangeFilters from '../components/estadistica/DateRangeFilters';

const EstadisticasHemoterapia = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    fecha_desde: '',
    fecha_hasta: '',
  });

  const [datos, setDatos] = useState({
    totalDonantes: 0,
    donantesActivos: 0,
    donacionesRecientes: 0,
    gruposSanguineos: {},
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

      // Obtener lista de donantes
      const donantesResp = await fetch(`${API}/donantes`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      let totalDonantes = 0;
      let donantesActivos = 0;
      let donacionesRecientes = 0;
      const gruposSanguineos = {};

      if (donantesResp.ok) {
        const donantes = await donantesResp.json();
        const donantesArray = Array.isArray(donantes) ? donantes : donantes.data || [];

        totalDonantes = donantesArray.length;

        // Filtrar por fechas si están definidas
        let donantesFiltrados = donantesArray;
        if (filtros.fecha_desde || filtros.fecha_hasta) {
          donantesFiltrados = donantesArray.filter((d) => {
            if (!d.fecha_ultima_donacion) return false;
            const fechaDonacion = new Date(d.fecha_ultima_donacion).toISOString().split('T')[0];
            if (filtros.fecha_desde && fechaDonacion < filtros.fecha_desde) return false;
            if (filtros.fecha_hasta && fechaDonacion > filtros.fecha_hasta) return false;
            return true;
          });
        }

        // Contar donantes activos (con donación reciente en los últimos 6 meses)
        const seisMesesAtras = new Date();
        seisMesesAtras.setMonth(seisMesesAtras.getMonth() - 6);
        const fechaSeisMeses = seisMesesAtras.toISOString().split('T')[0];

        donantesFiltrados.forEach((donante) => {
          // Contar por grupo sanguíneo
          const grupo = donante.grupo_sanguineo || 'Desconocido';
          gruposSanguineos[grupo] = (gruposSanguineos[grupo] || 0) + 1;

          // Donantes activos (con donación en últimos 6 meses)
          if (donante.fecha_ultima_donacion) {
            const fechaDonacion = new Date(donante.fecha_ultima_donacion).toISOString().split('T')[0];
            if (fechaDonacion >= fechaSeisMeses) {
              donantesActivos++;
            }
          }

          // Donaciones recientes (en el período filtrado o últimos 30 días)
          if (donante.fecha_ultima_donacion) {
            const fechaDonacion = new Date(donante.fecha_ultima_donacion).toISOString().split('T')[0];
            const treintaDiasAtras = new Date();
            treintaDiasAtras.setDate(treintaDiasAtras.getDate() - 30);
            const fechaTreintaDias = treintaDiasAtras.toISOString().split('T')[0];

            if (fechaDonacion >= fechaTreintaDias) {
              donacionesRecientes++;
            }
          }
        });
      }

      // TODO: Para transfusiones, necesitaríamos un endpoint específico o tabla de transfusiones

      setDatos({
        totalDonantes,
        donantesActivos,
        donacionesRecientes,
        gruposSanguineos,
      });
    } catch (err) {
      console.error('Error al cargar estadísticas de hemoterapia:', err);
      setError('Error al cargar estadísticas de hemoterapia');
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
          title="Estadísticas de Hemoterapia"
          subtitle="Análisis de donaciones y transfusiones de sangre."
        />

        <DateRangeFilters
          filtros={filtros}
          onChange={handleFiltroChange}
          onClear={limpiarFiltros}
        />

        {error && <p className={layout.errorMessage}>{error}</p>}

        {loading ? (
          <LoadingSpinner message="Cargando estadísticas de hemoterapia..." />
        ) : (
          <div className={layout.statsGrid}>
            <StatCard icon="🩸" value={datos.totalDonantes} label="Total Donantes" />
            <StatCard icon="✅" value={datos.donantesActivos} label="Donantes Activos (6 meses)" />
            <StatCard
              icon="❤️"
              value={datos.donacionesRecientes}
              label="Donaciones Recientes (30 días)"
            />
            <StatCard
              icon="📊"
              value={Object.keys(datos.gruposSanguineos).length}
              label="Grupos Sanguíneos"
            />
          </div>
        )}
      </div>
    </AppShell>
  );
};

export default EstadisticasHemoterapia;
