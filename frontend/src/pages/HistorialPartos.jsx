import React, { useState, useEffect, useCallback } from 'react';
import SidebarMaternidad from '../components/SidebarMaternidad';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Card, Badge, LoadingSpinner, EmptyState } from '../components/ui';
import { tipoPartoBadgeClass } from '../utils/maternidadUi';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const HistorialPartos = () => {
  const [partos, setPartos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    estado: '',
    fecha_desde: '',
    fecha_hasta: '',
  });

  const cargarPartos = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');

      const params = new URLSearchParams();
      if (filtros.estado) params.append('estado', filtros.estado);
      if (filtros.fecha_desde) params.append('fecha_desde', filtros.fecha_desde);
      if (filtros.fecha_hasta) params.append('fecha_hasta', filtros.fecha_hasta);

      const response = await fetch(`${API}/maternidad/partos?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setPartos(data.data || []);
      } else {
        setError('Error al cargar historial de partos');
      }
    } catch {
      setError('Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  }, [filtros]);

  useEffect(() => {
    cargarPartos();
  }, [cargarPartos]);

  const handleFiltroChange = (e) => {
    const { name, value } = e.target;
    setFiltros((prev) => ({ ...prev, [name]: value }));
  };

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
          title="Historial de partos"
          subtitle="Consulta el historial completo de partos"
        />

        <Card title="Filtros">
          <div className={layout.filtrosGrid}>
            <div className={layout.formGroup}>
              <label>Estado</label>
              <select
                name="estado"
                value={filtros.estado}
                onChange={handleFiltroChange}
                className={layout.filterSelect}
              >
                <option value="">Todos</option>
                <option value="activo">Activo</option>
                <option value="finalizado">Finalizado</option>
              </select>
            </div>
            <div className={layout.formGroup}>
              <label>Fecha desde</label>
              <input
                type="date"
                name="fecha_desde"
                value={filtros.fecha_desde}
                onChange={handleFiltroChange}
                className={layout.filterInput}
              />
            </div>
            <div className={layout.formGroup}>
              <label>Fecha hasta</label>
              <input
                type="date"
                name="fecha_hasta"
                value={filtros.fecha_hasta}
                onChange={handleFiltroChange}
                className={layout.filterInput}
              />
            </div>
          </div>
        </Card>

        {error && <p className={layout.errorMessage}>{error}</p>}

        {loading ? (
          <LoadingSpinner message="Cargando historial..." />
        ) : partos.length === 0 ? (
          <EmptyState
            icon="📋"
            title="No se encontraron partos"
            description="No hay partos que coincidan con los filtros seleccionados."
          />
        ) : (
          <Card>
            <div className={layout.tableContainer}>
              <table className={layout.table}>
                <thead>
                  <tr>
                    <th>Madre</th>
                    <th>DNI</th>
                    <th>Fecha/Hora Parto</th>
                    <th>Tipo</th>
                    <th>Cama</th>
                    <th>Médico</th>
                    <th>Recién Nacidos</th>
                    <th>Estado</th>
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
                        <Badge variant={parto.estado === 'activo' ? 'success' : 'default'}>
                          {parto.estado || 'N/A'}
                        </Badge>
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

export default HistorialPartos;
