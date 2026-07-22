import React, { useState, useEffect } from 'react';
import axios from 'axios';
import SidebarLaboratorio from '../components/SidebarLaboratorio';
import AppShell, { appLayout as styles } from '../components/layout/AppShell';
import { Card, PageHeader, StatCard, LoadingSpinner } from '../components/ui';

const LaboratorioDashboard = () => {
  const [estadisticas, setEstadisticas] = useState(null);
  const [estadisticasOrdenes, setEstadisticasOrdenes] = useState(null);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem('token');
  const api = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}`,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  useEffect(() => {
    cargarEstadisticas();
  }, []);

  const cargarEstadisticas = async () => {
    try {
      const [responseTurnos, responseOrdenes] = await Promise.all([
        api.get('/laboratorio/estadisticas'),
        api.get('/ordenes-laboratorio/estadisticas'),
      ]);
      setEstadisticas(responseTurnos.data);
      setEstadisticasOrdenes(responseOrdenes.data);
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
    } finally {
      setLoading(false);
    }
  };

  const stats = estadisticas?.estadisticas || {};
  const ordenStats = estadisticasOrdenes?.estadisticas || {};

  return (
    <AppShell sidebar={<SidebarLaboratorio />}>
      <div className={styles.container}>
        <PageHeader
          title="Dashboard Laboratorio"
          subtitle="Gestión de turnos, órdenes médicas y análisis clínicos"
        />

        {loading ? (
          <LoadingSpinner message="Cargando estadísticas..." />
        ) : (
          <>
            <Card title="Turnos de laboratorio" compact>
              <div className={styles.statsGrid}>
                <StatCard icon="📅" value={stats.total_turnos || 0} label="Total turnos" />
                <StatCard icon="⏳" value={stats.turnos_pendientes || 0} label="Pendientes" />
                <StatCard icon="✅" value={stats.turnos_completados || 0} label="Completados" />
                <StatCard icon="❌" value={stats.turnos_cancelados || 0} label="Cancelados" />
              </div>
            </Card>

            {estadisticasOrdenes && (
              <Card title="Órdenes médicas" description="Resumen de órdenes digitales" compact>
                <div className={styles.statsGrid}>
                  <StatCard icon="📋" value={ordenStats.total_ordenes || 0} label="Total órdenes" />
                  <StatCard icon="⏳" value={ordenStats.ordenes_pendientes || 0} label="Pendientes" />
                  <StatCard icon="🔬" value={ordenStats.ordenes_en_proceso || 0} label="En proceso" />
                  <StatCard icon="✅" value={ordenStats.ordenes_completadas || 0} label="Completadas" />
                </div>
              </Card>
            )}

            <p className={styles.subtitle} style={{ textAlign: 'center', marginTop: 'var(--space-4)' }}>
              Usá el menú lateral para gestionar turnos y procesar órdenes médicas.
            </p>
          </>
        )}
      </div>
    </AppShell>
  );
};

export default LaboratorioDashboard;
