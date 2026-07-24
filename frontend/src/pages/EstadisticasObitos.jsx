import React, { useState, useEffect } from 'react';
import SidebarEstadistica from '../components/SidebarEstadistica';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Card, StatCard, Badge, LoadingSpinner, EmptyState } from '../components/ui';
import DateRangeFilters from '../components/estadistica/DateRangeFilters';

const moduloBadgeVariant = {
  internacion: 'info',
  uti: 'error',
  guardia: 'warning',
  maternidad: 'default',
};

const EstadisticasObitos = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    fecha_desde: '',
    fecha_hasta: '',
    modulo: 'todos', // 'todos', 'internacion', 'uti', 'guardia', 'maternidad'
  });

  const [datos, setDatos] = useState({
    total: 0,
    internacion: 0,
    uti: 0,
    guardia: 0,
    maternidad: 0,
  });

  const [detalles, setDetalles] = useState([]);

  useEffect(() => {
    cargarDatos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtros]);

  const cargarDatos = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

      // Construir querystring
      const params = [];
      if (filtros.fecha_desde) params.push(`fecha_desde=${filtros.fecha_desde}`);
      if (filtros.fecha_hasta) params.push(`fecha_hasta=${filtros.fecha_hasta}`);
      if (filtros.modulo && filtros.modulo !== 'todos') {
        params.push(`modulo=${filtros.modulo}`);
      }
      const qs = params.length ? `?${params.join('&')}` : '';

      // Obtener fallecimientos
      const obitosResp = await fetch(`${API}/estadisticas/obitos${qs}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (obitosResp.ok) {
        const data = await obitosResp.json();
        setDatos({
          total: data.total || 0,
          internacion: data.internacion || 0,
          uti: data.uti || 0,
          guardia: data.guardia || 0,
          maternidad: data.maternidad || 0,
        });
        setDetalles(data.detalles || []);
      } else {
        const errorText = await obitosResp.text();
        console.error('Error al obtener óbitos:', obitosResp.status, errorText);
        setError('Error al cargar datos de óbitos');
      }
    } catch (err) {
      console.error('Error al cargar óbitos:', err);
      setError('Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleFiltroChange = (e) => {
    const { name, value } = e.target;
    setFiltros((prev) => ({ ...prev, [name]: value }));
  };

  const limpiarFiltros = () => {
    setFiltros({
      fecha_desde: '',
      fecha_hasta: '',
      modulo: 'todos',
    });
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return 'N/A';
    const date = new Date(fecha);
    return date.toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <AppShell sidebar={<SidebarEstadistica />}>
      <div className={layout.container}>
        <PageHeader
          title="Estadísticas de Óbitos"
          subtitle="Registro y análisis de fallecimientos en el hospital"
        />

        <DateRangeFilters
          filtros={filtros}
          onChange={handleFiltroChange}
          onClear={limpiarFiltros}
        >
          <div className={layout.formGroup} style={{ marginBottom: 0 }}>
            <label htmlFor="modulo">Módulo</label>
            <select
              id="modulo"
              name="modulo"
              value={filtros.modulo}
              onChange={handleFiltroChange}
              className={layout.filterSelect}
            >
              <option value="todos">Todos</option>
              <option value="internacion">Internación</option>
              <option value="uti">UTI</option>
              <option value="guardia">Guardia</option>
              <option value="maternidad">Maternidad</option>
            </select>
          </div>
        </DateRangeFilters>

        {error && <p className={layout.errorMessage}>{error}</p>}

        {loading ? (
          <LoadingSpinner message="Cargando datos..." />
        ) : (
          <>
            <div className={layout.statsGrid}>
              <StatCard icon="⚠️" value={datos.total} label="Total de Óbitos" />
              <StatCard icon="🏥" value={datos.internacion} label="Óbitos en Internación" />
              <StatCard icon="💉" value={datos.uti} label="Óbitos en UTI" />
              <StatCard icon="🚑" value={datos.guardia} label="Óbitos en Guardia" />
              <StatCard icon="👶" value={datos.maternidad} label="Óbitos en Maternidad" />
            </div>

            <Card title="Detalle">
              {detalles.length === 0 ? (
                <EmptyState
                  icon="📋"
                  title="Sin registros"
                  message="No se encontraron registros de óbitos para los filtros seleccionados."
                />
              ) : (
                <div className={layout.tableContainer}>
                  <table className={layout.table}>
                    <thead>
                      <tr>
                        <th>Fecha</th>
                        <th>Paciente</th>
                        <th>DNI</th>
                        <th>Módulo</th>
                        <th>Detalle</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detalles.map((obito, index) => (
                        <tr key={index}>
                          <td>{formatearFecha(obito.fecha)}</td>
                          <td>{obito.paciente_nombre || 'N/A'}</td>
                          <td>{obito.paciente_dni || 'N/A'}</td>
                          <td>
                            <Badge variant={moduloBadgeVariant[obito.modulo] || 'default'}>
                              {obito.modulo}
                            </Badge>
                          </td>
                          <td>{obito.detalle || '-'}</td>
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

export default EstadisticasObitos;
