import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SidebarMaternidad from '../components/SidebarMaternidad';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Card, Button, LoadingSpinner, EmptyState } from '../components/ui';
import mat from '../styles/maternidadPages.module.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const InternacionesActivas = () => {
  const navigate = useNavigate();
  const [internaciones, setInternaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const cargarInternaciones = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/maternidad/internaciones-pediatricas/activas`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();

      if (response.ok) {
        setInternaciones(data.data || []);
      } else {
        setError(data.message || 'Error al cargar internaciones activas');
      }
    } catch {
      setError('Error al conectar con el servidor.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarInternaciones();
  }, [cargarInternaciones]);

  const calcularEdad = (fechaNacimiento) => {
    if (!fechaNacimiento) return 'N/A';
    const hoy = new Date();
    const nacimiento = new Date(fechaNacimiento);
    let años = hoy.getFullYear() - nacimiento.getFullYear();
    let meses = hoy.getMonth() - nacimiento.getMonth();

    if (meses < 0) {
      años--;
      meses += 12;
    }

    if (años > 0) {
      return `${años} año${años > 1 ? 's' : ''}`;
    }
    return `${meses} mes${meses > 1 ? 'es' : ''}`;
  };

  return (
    <AppShell sidebar={<SidebarMaternidad />}>
      <div className={layout.container}>
        <PageHeader
          title="Internaciones pediátricas activas"
          subtitle="Listado de pacientes pediátricos internados actualmente"
          actions={
            <Button as={Link} to="/maternidad/internaciones-pediatricas/registrar">
              Registrar internación
            </Button>
          }
        />

        {error && <p className={layout.errorMessage}>{error}</p>}

        {loading ? (
          <LoadingSpinner message="Cargando internaciones activas..." />
        ) : internaciones.length === 0 ? (
          <EmptyState
            icon="🏥"
            title="No hay internaciones activas"
            description="No hay internaciones activas en este momento."
            action={
              <Button as={Link} to="/maternidad/internaciones-pediatricas/registrar">
                Registrar una internación
              </Button>
            }
          />
        ) : (
          <Card>
            <div className={layout.tableContainer}>
              <table className={layout.table}>
                <thead>
                  <tr>
                    <th>Paciente</th>
                    <th>DNI</th>
                    <th>Edad</th>
                    <th>Cama</th>
                    <th>Fecha Ingreso</th>
                    <th>Médico</th>
                    <th>Motivo</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {internaciones.map((internacion) => (
                    <tr key={internacion.id}>
                      <td>{internacion.paciente_nombre}</td>
                      <td>{internacion.paciente_dni}</td>
                      <td>{calcularEdad(internacion.paciente_fecha_nacimiento)}</td>
                      <td>{internacion.numero_cama || 'Sin asignar'}</td>
                      <td>{new Date(internacion.fecha_ingreso).toLocaleString('es-AR')}</td>
                      <td>{internacion.medico_nombre || 'N/A'}</td>
                      <td>
                        <span title={internacion.motivo_internacion}>
                          {internacion.motivo_internacion.length > 50
                            ? `${internacion.motivo_internacion.substring(0, 50)}...`
                            : internacion.motivo_internacion}
                        </span>
                      </td>
                      <td>
                        <div className={mat.accionesCell}>
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() =>
                              navigate(`/maternidad/internaciones-pediatricas/${internacion.id}`)
                            }
                          >
                            Ver
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            onClick={() =>
                              navigate(
                                `/maternidad/internaciones-pediatricas/${internacion.id}/dar-alta`
                              )
                            }
                          >
                            Dar alta
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </AppShell>
  );
};

export default InternacionesActivas;
