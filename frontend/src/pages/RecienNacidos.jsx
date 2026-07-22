import React, { useState, useEffect, useCallback } from 'react';
import SidebarMaternidad from '../components/SidebarMaternidad';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Card, LoadingSpinner, EmptyState } from '../components/ui';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const RecienNacidos = () => {
  const [recienNacidos, setRecienNacidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const cargarRecienNacidos = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/maternidad/recien-nacidos/activos`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setRecienNacidos(data.data || []);
      } else {
        setError('Error al cargar recién nacidos');
      }
    } catch {
      setError('Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarRecienNacidos();
  }, [cargarRecienNacidos]);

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
          title="Recién nacidos"
          subtitle="Gestión de recién nacidos activos"
        />

        {error && <p className={layout.errorMessage}>{error}</p>}

        {loading ? (
          <LoadingSpinner message="Cargando recién nacidos..." />
        ) : recienNacidos.length === 0 ? (
          <EmptyState
            icon="👶"
            title="No hay recién nacidos activos"
            description="No se encontraron recién nacidos activos en el sistema."
          />
        ) : (
          <Card>
            <div className={layout.tableContainer}>
              <table className={layout.table}>
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Sexo</th>
                    <th>Fecha Nacimiento</th>
                    <th>Peso (kg)</th>
                    <th>Talla (cm)</th>
                    <th>PC (cm)</th>
                    <th>Apgar 1min</th>
                    <th>Apgar 5min</th>
                    <th>Madre</th>
                    <th>Cuna</th>
                  </tr>
                </thead>
                <tbody>
                  {recienNacidos.map((rn) => (
                    <tr key={rn.id}>
                      <td>{rn.nombre || 'Sin nombre'}</td>
                      <td>{rn.sexo || 'N/A'}</td>
                      <td>{formatearFecha(rn.fecha_hora_nacimiento)}</td>
                      <td>{rn.peso_nacimiento || 'N/A'}</td>
                      <td>{rn.talla_nacimiento || 'N/A'}</td>
                      <td>{rn.pc_nacimiento || 'N/A'}</td>
                      <td>{rn.apgar_1min !== null ? rn.apgar_1min : 'N/A'}</td>
                      <td>{rn.apgar_5min !== null ? rn.apgar_5min : 'N/A'}</td>
                      <td>{rn.madre_nombre || 'N/A'}</td>
                      <td>{rn.cuna_numero || 'Sin asignar'}</td>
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

export default RecienNacidos;
