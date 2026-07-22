import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import SidebarMedicoGuardia from '../components/SidebarMedicoGuardia';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Card, StatCard, Button, LoadingSpinner, EmptyState } from '../components/ui';
import { urgenciaBadgeClass } from '../utils/enfermeriaGuardiaUi';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const DashboardMedicoGuardia = () => {
  const navigate = useNavigate();
  const [estadisticas, setEstadisticas] = useState({
    pacientesEnEspera: 0,
    pacientesEnAtencion: 0,
    pacientesConSignosVitales: 0,
    totalIngresos: 0,
  });
  const [pacientes, setPacientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const cargarDatos = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [statsRes, pacRes] = await Promise.all([
        fetch(`${API}/medico-guardia/estadisticas`, { headers }),
        fetch(`${API}/medico-guardia/pacientes`, { headers }),
      ]);

      if (statsRes.ok) {
        const data = await statsRes.json();
        setEstadisticas(data.estadisticas);
      }

      if (pacRes.ok) {
        const data = await pacRes.json();
        setPacientes(data.pacientes || []);
      } else {
        setError('Error al cargar pacientes');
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
    <AppShell sidebar={<SidebarMedicoGuardia />}>
      <div className={layout.container}>
        <PageHeader
          title="Dashboard Médico de Guardia"
          subtitle="Pacientes con signos vitales registrados — listos para atención e indicaciones"
          actions={
            <Button type="button" variant="secondary" onClick={cargarDatos} disabled={loading}>
              Actualizar
            </Button>
          }
        />

        {error && <p className={layout.errorMessage}>{error}</p>}

        {loading ? (
          <LoadingSpinner message="Cargando pacientes..." />
        ) : (
          <>
            <div className={layout.statsGrid}>
              <StatCard
                icon="⏳"
                value={estadisticas.pacientesEnEspera}
                label="En espera (sin signos)"
              />
              <StatCard
                icon="👨‍⚕️"
                value={estadisticas.pacientesEnAtencion}
                label="En atención"
              />
              <StatCard
                icon="💓"
                value={estadisticas.pacientesConSignosVitales}
                label="Con signos vitales"
              />
              <StatCard icon="🏥" value={estadisticas.totalIngresos} label="Total ingresos" />
            </div>

            <Card
              title="Pacientes en guardia"
              description={`${pacientes.length} paciente(s) disponible(s) para indicaciones`}
            >
              {pacientes.length === 0 ? (
                <EmptyState
                  icon="💤"
                  title="Sin pacientes en atención"
                  message="Aparecerán aquí cuando enfermería registre los signos vitales del ingreso."
                />
              ) : (
                <div className={layout.tableContainer}>
                  <table className={layout.table}>
                    <thead>
                      <tr>
                        <th>Paciente</th>
                        <th>Motivo</th>
                        <th>Urgencia</th>
                        <th>Fecha</th>
                        <th>Hora</th>
                        <th>Acción</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pacientes.map((paciente) => (
                        <tr key={paciente.ingreso_id}>
                          <td>
                            <strong>{paciente.nombre_completo}</strong>
                            {paciente.edad != null && (
                              <div className={layout.subtitle}>{paciente.edad} años</div>
                            )}
                          </td>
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
                                navigate(`/medico-guardia/indicaciones/${paciente.ingreso_id}`)
                              }
                            >
                              Indicaciones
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

export default DashboardMedicoGuardia;
