import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SidebarVacunacion from '../components/SidebarVacunacion';
import AppShell, { appLayout as styles } from '../components/layout/AppShell';
import { PageHeader, Card, StatCard, Button, LoadingSpinner } from '../components/ui';
import vStyles from '../styles/vacunacionPages.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const VacunacionDashboard = () => {
  const [stats, setStats] = useState({
    aplicadasHoy: 0,
    pendientes: 0,
    stockBajo: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const nombre = localStorage.getItem('nombre_completo') || 'Usuario';

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/vacunacion/estadisticas`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setStats({
          aplicadasHoy: Number(data.aplicadasHoy) || 0,
          pendientes: Number(data.pendientes) || 0,
          stockBajo: Number(data.stockBajo) || 0,
        });
      } else {
        setError('Error al cargar estadísticas');
      }
    } catch {
      setError('Error al cargar estadísticas');
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    { key: 'aplicar', label: 'Aplicar Vacuna', path: '/vacunacion/aplicar-vacuna', icon: '💉' },
    { key: 'buscar', label: 'Buscar Paciente', path: '/vacunacion/buscar-paciente', icon: '🔍' },
    { key: 'stock', label: 'Control de Stock', path: '/vacunacion/control-stock', icon: '📦' },
    { key: 'recordatorios', label: 'Recordatorios', path: '/vacunacion/recordatorios', icon: '⏰' },
  ];

  return (
    <AppShell sidebar={<SidebarVacunacion />}>
      <div className={styles.container}>
        <PageHeader
          title={`Bienvenido/a, ${nombre}`}
          subtitle="Portal de Vacunación — gestión de vacunas y recordatorios"
          meta={new Date().toLocaleDateString('es-AR')}
        />

        {loading ? (
          <LoadingSpinner message="Cargando estadísticas..." />
        ) : (
          <>
            {error && <p className={styles.errorMessage}>{error}</p>}

            <div className={styles.statsGrid}>
              <StatCard
                icon="💉"
                value={stats.aplicadasHoy}
                label="Vacunas aplicadas hoy"
              />
              <StatCard
                icon="⏳"
                value={stats.pendientes}
                label="Vacunas pendientes"
              />
              <StatCard icon="📦" value={stats.stockBajo} label="Stock bajo" />
            </div>

            <Card title="Acciones rápidas" description="Accesos directos a las tareas más frecuentes">
              <div className={vStyles.quickActions}>
                {quickActions.map((action) => (
                  <Button
                    key={action.key}
                    variant="primary"
                    onClick={() => navigate(action.path)}
                  >
                    {action.icon} {action.label}
                  </Button>
                ))}
              </div>
            </Card>
          </>
        )}
      </div>
    </AppShell>
  );
};

export default VacunacionDashboard;
