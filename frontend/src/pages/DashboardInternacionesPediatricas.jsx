import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import SidebarMaternidad from '../components/SidebarMaternidad';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Card, StatCard, Button, LoadingSpinner, EmptyState } from '../components/ui';
import mat from '../styles/maternidadPages.module.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const DashboardInternacionesPediatricas = () => {
  const [estadisticas, setEstadisticas] = useState({
    internacionesHoy: 0,
    internacionesActivas: 0,
    altasHoy: 0,
    camasOcupadas: 0,
  });
  const [internacionesRecientes, setInternacionesRecientes] = useState([]);
  const [loading, setLoading] = useState(true);

  const cargarEstadisticas = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      const hoy = new Date().toISOString().split('T')[0];

      const [activasResponse, todasResponse, altasResponse] = await Promise.all([
        fetch(`${API}/maternidad/internaciones-pediatricas/activas`, { headers }),
        fetch(`${API}/maternidad/internaciones-pediatricas?fecha_desde=${hoy}`, { headers }),
        fetch(`${API}/maternidad/internaciones-pediatricas?estado=alta&fecha_desde=${hoy}`, {
          headers,
        }),
      ]);

      if (activasResponse.ok) {
        const activasData = await activasResponse.json();
        const internaciones = activasData.data || [];

        setEstadisticas((prev) => ({
          ...prev,
          internacionesActivas: internaciones.length,
          camasOcupadas: internaciones.filter((i) => i.cama_id).length,
        }));
        setInternacionesRecientes(internaciones.slice(0, 5));
      }

      if (todasResponse.ok) {
        const todasData = await todasResponse.json();
        const internacionesHoy =
          todasData.data?.filter((i) => {
            const fechaIngreso = new Date(i.fecha_ingreso).toISOString().split('T')[0];
            return fechaIngreso === hoy;
          }).length || 0;

        setEstadisticas((prev) => ({
          ...prev,
          internacionesHoy,
        }));
      }

      if (altasResponse.ok) {
        const altasData = await altasResponse.json();
        const altasHoy =
          altasData.data?.filter((a) => {
            const fechaAlta = new Date(a.fecha_egreso).toISOString().split('T')[0];
            return fechaAlta === hoy;
          }).length || 0;

        setEstadisticas((prev) => ({
          ...prev,
          altasHoy,
        }));
      }
    } catch (err) {
      console.error('Error al cargar estadísticas:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarEstadisticas();
  }, [cargarEstadisticas]);

  return (
    <AppShell sidebar={<SidebarMaternidad />}>
      <div className={layout.container}>
        <PageHeader
          title="Internaciones pediátricas"
          subtitle="Gestión de internaciones de pacientes pediátricos en el sector de maternidad"
          actions={
            <Button as={Link} to="/maternidad/internaciones-pediatricas/registrar">
              Registrar internación
            </Button>
          }
        />

        {loading ? (
          <LoadingSpinner message="Cargando dashboard de internaciones pediátricas..." />
        ) : (
          <>
            <div className={layout.statsGrid}>
              <StatCard icon="📥" value={estadisticas.internacionesHoy} label="Internaciones hoy" />
              <StatCard
                icon="🏥"
                value={estadisticas.internacionesActivas}
                label="Internaciones activas"
              />
              <StatCard icon="🛏️" value={estadisticas.camasOcupadas} label="Camas ocupadas" />
              <StatCard icon="✅" value={estadisticas.altasHoy} label="Altas hoy" />
            </div>

            <Card
              title="Internaciones activas recientes"
              headerAction={
                <Button
                  as={Link}
                  to="/maternidad/internaciones-pediatricas/activas"
                  variant="secondary"
                  size="sm"
                >
                  Ver todas
                </Button>
              }
            >
              {internacionesRecientes.length === 0 ? (
                <EmptyState
                  icon="🏥"
                  title="Sin internaciones activas"
                  description="No hay internaciones activas en este momento."
                />
              ) : (
                internacionesRecientes.map((internacion) => (
                  <div key={internacion.id} className={mat.partoCard}>
                    <div className={mat.partoCardHeader}>
                      <h3>Paciente: {internacion.paciente_nombre}</h3>
                      <div className={mat.accionesCell}>
                        <Button
                          as={Link}
                          to={`/maternidad/internaciones-pediatricas/${internacion.id}`}
                          variant="secondary"
                          size="sm"
                        >
                          Ver detalle
                        </Button>
                        <Button
                          as={Link}
                          to={`/maternidad/internaciones-pediatricas/${internacion.id}/dar-alta`}
                          size="sm"
                        >
                          Dar alta
                        </Button>
                      </div>
                    </div>
                    <div className={mat.partoMeta}>
                      <div>
                        <strong>DNI:</strong> {internacion.paciente_dni}
                      </div>
                      <div>
                        <strong>Cama:</strong> {internacion.numero_cama || 'Sin asignar'}
                      </div>
                      <div>
                        <strong>Ingreso:</strong>{' '}
                        {new Date(internacion.fecha_ingreso).toLocaleString('es-AR')}
                      </div>
                      <div>
                        <strong>Médico:</strong> {internacion.medico_nombre || 'N/A'}
                      </div>
                      <div>
                        <strong>Motivo:</strong>{' '}
                        {internacion.motivo_internacion.substring(0, 50)}...
                      </div>
                    </div>
                  </div>
                ))
              )}
            </Card>
          </>
        )}
      </div>
    </AppShell>
  );
};

export default DashboardInternacionesPediatricas;
