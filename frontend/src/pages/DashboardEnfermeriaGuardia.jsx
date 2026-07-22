import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import SidebarEnfermeriaGuardia from '../components/SidebarEnfermeriaGuardia';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Card, StatCard, Button, LoadingSpinner, EmptyState } from '../components/ui';
import { urgenciaBadgeClass } from '../utils/enfermeriaGuardiaUi';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const DashboardEnfermeriaGuardia = () => {
  const navigate = useNavigate();
  const [estadisticas, setEstadisticas] = useState({
    pacientesEnEspera: 0,
    signosVitalesPendientes: 0,
    signosVitalesCompletados: 0,
    totalIngresos: 0,
    ingresosHoy: 0,
  });
  const [pacientesPendientes, setPacientesPendientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const cargarDatos = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [statsRes, pacRes] = await Promise.all([
        fetch(`${API}/enfermeria-guardia/estadisticas`, { headers }),
        fetch(`${API}/enfermeria-guardia/pacientes-pendientes`, { headers }),
      ]);

      if (statsRes.ok) {
        const data = await statsRes.json();
        setEstadisticas(data.estadisticas);
      } else {
        setError('Error al cargar estadísticas');
      }

      if (pacRes.ok) {
        const data = await pacRes.json();
        setPacientesPendientes(data.pacientes || []);
      }
    } catch {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const formatFecha = (fecha) =>
    new Date(fecha).toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });

  const formatHora = (fecha) =>
    new Date(fecha).toLocaleTimeString('es-AR', {
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <AppShell sidebar={<SidebarEnfermeriaGuardia />}>
      <div className={layout.container}>
        <PageHeader
          title="Dashboard Enfermería de Guardia"
          subtitle="Signos vitales y pacientes en espera de evaluación"
          actions={
            <Button type="button" variant="secondary" onClick={cargarDatos} disabled={loading}>
              Actualizar
            </Button>
          }
        />

        {error && <p className={layout.errorMessage}>{error}</p>}

        {loading ? (
          <LoadingSpinner message="Cargando dashboard..." />
        ) : (
          <>
            <div className={layout.statsGrid}>
              <StatCard
                icon="⏳"
                value={estadisticas.pacientesEnEspera}
                label="Pacientes en espera"
              />
              <StatCard
                icon="💓"
                value={estadisticas.signosVitalesPendientes}
                label="Signos vitales pendientes"
              />
              <StatCard
                icon="✅"
                value={estadisticas.signosVitalesCompletados}
                label="Signos registrados"
              />
              <StatCard
                icon="🏥"
                value={estadisticas.totalIngresos}
                label="Total ingresos"
              />
              {estadisticas.ingresosHoy != null && (
                <StatCard
                  icon="📅"
                  value={estadisticas.ingresosHoy}
                  label="Ingresos hoy"
                />
              )}
            </div>

            <Card
              title="Pacientes pendientes de signos vitales"
              description={`${pacientesPendientes.length} paciente(s) sin control inicial`}
            >
              {pacientesPendientes.length === 0 ? (
                <EmptyState
                  icon="🎉"
                  title="Sin pendientes"
                  message="No hay pacientes en espera de signos vitales en este momento."
                />
              ) : (
                <div className={layout.tableContainer}>
                  <table className={layout.table}>
                    <thead>
                      <tr>
                        <th>Paciente</th>
                        <th>DNI</th>
                        <th>Motivo</th>
                        <th>Urgencia</th>
                        <th>Ingreso</th>
                        <th>Hora</th>
                        <th>Acción</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pacientesPendientes.map((paciente) => (
                        <tr key={paciente.ingreso_id}>
                          <td>
                            <strong>{paciente.nombre_completo}</strong>
                            {paciente.edad != null && (
                              <div className={layout.subtitle}>{paciente.edad} años</div>
                            )}
                          </td>
                          <td>{paciente.dni}</td>
                          <td>{paciente.motivo_consulta}</td>
                          <td>
                            <span className={urgenciaBadgeClass(paciente.nivel_urgencia)}>
                              {paciente.nivel_urgencia}
                            </span>
                          </td>
                          <td>{formatFecha(paciente.fecha_ingreso)}</td>
                          <td>{formatHora(paciente.fecha_ingreso)}</td>
                          <td>
                            <Button
                              type="button"
                              variant="primary"
                              size="sm"
                              onClick={() =>
                                navigate(
                                  `/enfermeria-guardia/signos-vitales/${paciente.usuario_id}`
                                )
                              }
                            >
                              Registrar signos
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

export default DashboardEnfermeriaGuardia;
