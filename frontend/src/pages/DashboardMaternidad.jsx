import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import SidebarMaternidad from '../components/SidebarMaternidad';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Card, StatCard, Button, LoadingSpinner, EmptyState, Badge } from '../components/ui';
import { tipoPartoBadgeClass } from '../utils/maternidadUi';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const DashboardMaternidad = () => {
  const [estadisticas, setEstadisticas] = useState({
    partosHoy: 0,
    partosActivos: 0,
    recienNacidosActivos: 0,
    altasHoy: 0,
  });
  const [partosRecientes, setPartosRecientes] = useState([]);
  const [loading, setLoading] = useState(true);

  const cargarEstadisticas = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      const hoy = new Date().toISOString().split('T')[0];

      const [partosResponse, rnResponse, altasResponse] = await Promise.all([
        fetch(`${API}/maternidad/partos/activos`, { headers }),
        fetch(`${API}/maternidad/recien-nacidos/activos`, { headers }),
        fetch(`${API}/maternidad/altas?fecha_desde=${hoy}`, { headers }),
      ]);

      if (partosResponse.ok) {
        const partosData = await partosResponse.json();
        const partos = partosData.data || [];
        const partosHoy = partos.filter((p) => {
          const fechaParto = new Date(p.fecha_hora_parto).toISOString().split('T')[0];
          return fechaParto === hoy;
        });
        setEstadisticas((prev) => ({
          ...prev,
          partosHoy: partosHoy.length,
          partosActivos: partos.length,
        }));
        setPartosRecientes(partos.slice(0, 5));
      }

      if (rnResponse.ok) {
        const rnData = await rnResponse.json();
        const rn = rnData.data || [];
        setEstadisticas((prev) => ({ ...prev, recienNacidosActivos: rn.length }));
      }

      if (altasResponse.ok) {
        const altasData = await altasResponse.json();
        const altas = altasData.data || [];
        setEstadisticas((prev) => ({ ...prev, altasHoy: altas.length }));
      }
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarEstadisticas();
  }, [cargarEstadisticas]);

  const formatearFecha = (fecha) => {
    if (!fecha) return '—';
    return new Date(fecha).toLocaleString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <AppShell sidebar={<SidebarMaternidad />}>
      <div className={layout.container}>
        <PageHeader
          title="Maternidad"
          subtitle="Gestión de partos y recién nacidos"
          actions={
            <Button as={Link} to="/maternidad/registrar-parto">
              Registrar parto
            </Button>
          }
        />

        {loading ? (
          <LoadingSpinner message="Cargando dashboard..." />
        ) : (
          <>
            <div className={layout.statsGrid}>
              <StatCard icon="🤱" value={estadisticas.partosHoy} label="Partos hoy" />
              <StatCard icon="🏥" value={estadisticas.partosActivos} label="Partos activos" />
              <StatCard
                icon="👶"
                value={estadisticas.recienNacidosActivos}
                label="Recién nacidos activos"
              />
              <StatCard icon="✅" value={estadisticas.altasHoy} label="Altas hoy" />
            </div>

            <Card
              title="Partos activos recientes"
              headerAction={
                <Button as={Link} to="/maternidad/partos-activos" variant="secondary" size="sm">
                  Ver todos
                </Button>
              }
            >
              {partosRecientes.length === 0 ? (
                <EmptyState
                  icon="🤱"
                  title="No hay partos activos"
                  description="Registrá un parto para verlo en esta lista."
                />
              ) : (
                <div className={layout.tableContainer}>
                  <table className={layout.table}>
                    <thead>
                      <tr>
                        <th>Madre</th>
                        <th>DNI</th>
                        <th>Fecha/hora</th>
                        <th>Tipo</th>
                        <th>Cama</th>
                        <th>RN</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {partosRecientes.map((parto) => (
                        <tr key={parto.id}>
                          <td>{parto.madre_nombre || 'N/A'}</td>
                          <td>{parto.madre_dni || 'N/A'}</td>
                          <td>{formatearFecha(parto.fecha_hora_parto)}</td>
                          <td>
                            <span className={`${layout.badge} ${tipoPartoBadgeClass(parto.tipo_parto)}`}>
                              {parto.tipo_parto || 'N/A'}
                            </span>
                          </td>
                          <td>{parto.numero_cama || 'Sin asignar'}</td>
                          <td>{parto.total_recien_nacidos || 0}</td>
                          <td>
                            <Button as={Link} to={`/maternidad/partos/${parto.id}`} variant="secondary" size="sm">
                              Ver detalle
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </>
        )}
      </div>
    </AppShell>
  );
};

export default DashboardMaternidad;
