import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SidebarMaternidad from '../components/SidebarMaternidad';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Card, Button, LoadingSpinner, EmptyState } from '../components/ui';
import { tipoPartoBadgeClass } from '../utils/maternidadUi';
import mat from '../styles/maternidadPages.module.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const PartosActivos = () => {
  const navigate = useNavigate();
  const [partos, setPartos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const cargarPartos = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/maternidad/partos/activos`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setPartos(data.data || []);
      } else {
        setError('Error al cargar partos activos');
      }
    } catch {
      setError('Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarPartos();
  }, [cargarPartos]);

  const formatearFecha = (fecha) => {
    if (!fecha) return 'N/A';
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
          title="Partos activos"
          subtitle="Gestión de partos en curso"
          actions={
            <Button as={Link} to="/maternidad/registrar-parto">
              Registrar parto
            </Button>
          }
        />

        {error && <p className={layout.errorMessage}>{error}</p>}

        {loading ? (
          <LoadingSpinner message="Cargando partos activos..." />
        ) : partos.length === 0 ? (
          <EmptyState
            icon="🤱"
            title="No hay partos activos"
            description="No se encontraron partos activos en el sistema."
            action={
              <Button as={Link} to="/maternidad/registrar-parto">
                Registrar primer parto
              </Button>
            }
          />
        ) : (
          <Card>
            <div className={layout.tableContainer}>
              <table className={layout.table}>
                <thead>
                  <tr>
                    <th>Madre</th>
                    <th>DNI</th>
                    <th>Fecha/hora</th>
                    <th>Tipo</th>
                    <th>Cama</th>
                    <th>Médico</th>
                    <th>RN</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {partos.map((parto) => (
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
                      <td>{parto.medico_nombre || 'Sin asignar'}</td>
                      <td>{parto.total_recien_nacidos || 0}</td>
                      <td>
                        <div className={mat.accionesCell}>
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => navigate(`/maternidad/partos/${parto.id}`)}
                          >
                            Ver
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => navigate(`/maternidad/partos/${parto.id}/crear-rn`)}
                          >
                            + RN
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

export default PartosActivos;
