import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import SidebarEnfermeriaUTI from '../components/SidebarEnfermeriaUTI';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Card, StatCard, Button, LoadingSpinner } from '../components/ui';
import uti from '../styles/utiPages.module.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const DashboardEnfermeriaUTI = () => {
  const [estadisticas, setEstadisticas] = useState({
    pacientesActivos: 0,
    camasOcupadas: 0,
    camasDisponibles: 0,
  });
  const [loading, setLoading] = useState(true);

  const cargarEstadisticas = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      };

      const response = await fetch(`${API}/ingreso-uti/pacientes-activos`, { headers });
      if (response.ok) {
        const responseData = await response.json();
        const dataPacientes = responseData.data || responseData;
        const pacientes = Array.isArray(dataPacientes) ? dataPacientes : [];
        const camasOcupadas = pacientes.length;
        const camasDisponibles = Math.max(0, 4 - camasOcupadas);
        setEstadisticas({
          pacientesActivos: pacientes.length,
          camasOcupadas,
          camasDisponibles,
        });
      }
    } catch (error) {
      console.error('Error cargando estadísticas UTI:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarEstadisticas();
  }, [cargarEstadisticas]);

  const accionesRapidas = [
    {
      titulo: 'Ver pacientes UTI',
      descripcion: 'Consultar pacientes activos',
      icono: '👥',
      link: '/enfermeria-uti/pacientes',
    },
    {
      titulo: 'Indicaciones médicas',
      descripcion: 'Ver indicaciones del médico UTI',
      icono: '📋',
      link: '/enfermeria-uti/indicaciones',
    },
  ];

  return (
    <AppShell sidebar={<SidebarEnfermeriaUTI />}>
      <div className={layout.container}>
        <PageHeader
          title="Dashboard Enfermería UTI"
          subtitle="Pacientes de terapia intensiva e indicaciones médicas"
          actions={
            <Button type="button" variant="secondary" onClick={cargarEstadisticas} disabled={loading}>
              Actualizar
            </Button>
          }
        />

        {loading ? (
          <LoadingSpinner message="Cargando dashboard..." />
        ) : (
          <>
            <div className={layout.statsGrid}>
              <StatCard icon="👥" value={estadisticas.pacientesActivos} label="Pacientes activos" />
              <StatCard
                icon="🛏️"
                value={`${estadisticas.camasOcupadas} / ${estadisticas.camasOcupadas + estadisticas.camasDisponibles}`}
                label="Camas UTI"
              />
              <StatCard icon="👩‍⚕️" value="24/7" label="Cobertura enfermería" />
              <StatCard icon="📈" value="Activo" label="Monitoreo" />
            </div>

            <Card title="Acciones rápidas">
              <div className={uti.quickActions}>
                {accionesRapidas.map((accion) => (
                  <Link key={accion.link} to={accion.link} className={uti.quickActionCard}>
                    <span className={uti.quickActionIcon}>{accion.icono}</span>
                    <div>
                      <h3>{accion.titulo}</h3>
                      <p>{accion.descripcion}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </Card>

            <Card title="Información del módulo" compact>
              <p style={{ margin: 0, fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                <strong>Rol:</strong> Enfermería UTI · <strong>Módulo:</strong> Terapia intensiva · Gestión de
                pacientes, indicaciones y monitoreo.
              </p>
            </Card>
          </>
        )}
      </div>
    </AppShell>
  );
};

export default DashboardEnfermeriaUTI;
