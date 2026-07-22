import React, { useState } from 'react';
import SidebarMedicoUTI from '../components/SidebarMedicoUTI';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Card, StatCard } from '../components/ui';
import uti from '../styles/utiPages.module.css';

const DashboardTerapiaIntensiva = () => {
  const [stats] = useState({
    camasOcupadas: 2,
    camasDisponibles: 2,
    medicosDisponibles: 3,
    pacientesCriticos: 1,
  });

  const [recentActivity] = useState([
    { id: 1, action: 'Paciente ingresado a Cama 1', time: '10:30', type: 'ingreso' },
    { id: 2, action: 'Alerta de presión arterial - Cama 3', time: '09:45', type: 'alerta' },
    { id: 3, action: 'Medicación administrada - Cama 2', time: '09:20', type: 'medicacion' },
  ]);

  const totalCamas = stats.camasOcupadas + stats.camasDisponibles;

  const activityIcon = (type) => {
    if (type === 'ingreso') return '➕';
    if (type === 'alerta') return '⚠️';
    return '💊';
  };

  return (
    <AppShell sidebar={<SidebarMedicoUTI />}>
      <div className={layout.container}>
        <PageHeader
          title="Dashboard Terapia Intensiva"
          subtitle="Gestión de pacientes críticos y monitoreo en UTI"
          meta="Sistema activo"
        />

        <div className={layout.statsGrid}>
          <StatCard icon="📊" value={stats.pacientesCriticos} label="Pacientes críticos" />
          <StatCard
            icon="🛏️"
            value={`${stats.camasOcupadas} / ${totalCamas}`}
            label="Camas ocupadas"
          />
          <StatCard icon="👨‍⚕️" value={stats.medicosDisponibles} label="Médicos disponibles" />
          <StatCard icon="📈" value="Activo" label="Monitoreo continuo" />
        </div>

        <Card title="Actividad reciente">
          <div className={uti.activityList}>
            {recentActivity.map((activity) => (
              <div key={activity.id} className={uti.activityItem}>
                <span>{activityIcon(activity.type)}</span>
                <div>
                  <p>{activity.action}</p>
                  <span className={uti.activityTime}>{activity.time}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
};

export default DashboardTerapiaIntensiva;
