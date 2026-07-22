import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SidebarFarmacia from '../components/SidebarFarmacia';
import AppShell, { appLayout as styles } from '../components/layout/AppShell';
import { PageHeader, Card, StatCard, LoadingSpinner } from '../components/ui';
import fStyles from '../styles/farmaciaPages.module.css';

const FarmaciaDashboard = () => {
  const [stats, setStats] = useState({
    totalMedicamentos: 0,
    stockBajo: 0,
    recetasPendientes: 0,
    dispensacionesHoy: 0,
  });
  const [loading, setLoading] = useState(true);

  const nombre =
    JSON.parse(localStorage.getItem('userData') || '{}')?.nombre ||
    localStorage.getItem('nombre_completo') ||
    'Usuario';

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const api = import.meta.env.VITE_API_URL;

      const [recetasResponse, medicamentosResponse] = await Promise.all([
        fetch(`${api}/farmacia/recetas/stats`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${api}/farmacia/medicamentos/stats`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (recetasResponse.ok && medicamentosResponse.ok) {
        const recetasStats = await recetasResponse.json();
        const medicamentosStats = await medicamentosResponse.json();

        setStats({
          totalMedicamentos: Number(medicamentosStats.total_medicamentos) || 0,
          stockBajo: Number(medicamentosStats.stock_bajo) || 0,
          recetasPendientes: Number(recetasStats.recetas_pendientes) || 0,
          dispensacionesHoy: Number(recetasStats.recetas_hoy) || 0,
        });
      }
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      to: '/farmacia/recetas',
      icon: '📋',
      title: 'Ver recetas',
      description: 'Procesar recetas pendientes',
    },
    {
      to: '/farmacia/stock',
      icon: '📦',
      title: 'Control de stock',
      description: 'Gestionar inventario',
    },
    {
      to: '/farmacia/medicamentos',
      icon: '💊',
      title: 'Gestionar medicamentos',
      description: 'Agregar y editar medicamentos',
    },
    {
      to: '/farmacia/movimientos',
      icon: '📊',
      title: 'Movimientos',
      description: 'Ver entradas y salidas',
    },
  ];

  return (
    <AppShell sidebar={<SidebarFarmacia />}>
      <div className={styles.container}>
        <PageHeader
          title="Farmacia"
          subtitle="Dashboard de gestión farmacéutica"
          meta={new Date().toLocaleDateString('es-AR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        />

        <p className={styles.subtitle} style={{ marginTop: 0, marginBottom: 'var(--space-6)' }}>
          Bienvenido/a, {nombre}
        </p>

        {loading ? (
          <LoadingSpinner message="Cargando estadísticas..." />
        ) : (
          <>
            <div className={styles.statsGrid}>
              <StatCard icon="💊" value={stats.totalMedicamentos} label="Total medicamentos" />
              <StatCard icon="⚠️" value={stats.stockBajo} label="Stock bajo" />
              <StatCard icon="📋" value={stats.recetasPendientes} label="Recetas pendientes" />
              <StatCard icon="📦" value={stats.dispensacionesHoy} label="Dispensaciones hoy" />
            </div>

            <Card title="Acciones rápidas" description="Accesos directos a las tareas del módulo">
              <div className={fStyles.quickActions}>
                {quickActions.map((action) => (
                  <Link key={action.to} to={action.to} className={fStyles.actionLink}>
                    <span className={fStyles.actionIcon}>{action.icon}</span>
                    <div className={fStyles.actionText}>
                      <h3>{action.title}</h3>
                      <p>{action.description}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </Card>
          </>
        )}
      </div>
    </AppShell>
  );
};

export default FarmaciaDashboard;
