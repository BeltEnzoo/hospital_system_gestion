import React, { useState, useEffect, useCallback } from 'react';
import SidebarEnfermeriaGuardia from '../components/SidebarEnfermeriaGuardia';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Card, StatCard, Button, LoadingSpinner, EmptyState, Badge } from '../components/ui';
import { urgenciaBadgeClass } from '../utils/enfermeriaGuardiaUi';
import eStyles from '../styles/enfermeriaGuardiaPages.module.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const filtrosIniciales = {
  estado: '',
  paciente_id: '',
  medico_id: '',
  fecha_desde: '',
  fecha_hasta: '',
};

const HistorialInyectables = () => {
  const [inyectables, setInyectables] = useState([]);
  const [estadisticas, setEstadisticas] = useState({});
  const [inyectablesComunes, setInyectablesComunes] = useState([]);
  const [filtros, setFiltros] = useState(filtrosIniciales);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const cargarHistorial = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      Object.entries(filtros).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });

      const response = await fetch(
        `${API}/enfermeria-guardia/historial-inyectables?${params}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.ok) {
        const data = await response.json();
        setInyectables(data.inyectables || []);
        setEstadisticas(data.estadisticas || {});
        setInyectablesComunes(data.inyectables_comunes || []);
      } else {
        setError('Error al cargar el historial');
      }
    } catch {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  }, [filtros]);

  useEffect(() => {
    cargarHistorial();
  }, [cargarHistorial]);

  const formatDate = (dateString) => {
    if (!dateString) return '—';
    try {
      return new Date(dateString).toLocaleString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  return (
    <AppShell sidebar={<SidebarEnfermeriaGuardia />}>
      <div className={layout.container}>
        <PageHeader
          title="Historial de inyectables"
          subtitle="Consulta de indicaciones médicas aplicadas y pendientes"
          actions={
            <Button type="button" variant="secondary" onClick={cargarHistorial}>
              Actualizar
            </Button>
          }
        />

        {error && <p className={layout.errorMessage}>{error}</p>}

        <div className={layout.statsGrid}>
          <StatCard icon="📋" value={loading ? '—' : estadisticas.total ?? 0} label="Total" />
          <StatCard icon="✅" value={loading ? '—' : estadisticas.aplicados ?? 0} label="Aplicados" />
          <StatCard icon="⏳" value={loading ? '—' : estadisticas.pendientes ?? 0} label="Pendientes" />
          <StatCard
            icon="📅"
            value={loading ? '—' : estadisticas.aplicados_hoy ?? 0}
            label="Aplicados hoy"
          />
        </div>

        {inyectablesComunes.length > 0 && (
          <Card title="Inyectables más indicados" description="Frecuencia en el período filtrado">
            <div className={eStyles.comunesGrid}>
              {inyectablesComunes.map((item, index) => (
                <div key={index} className={eStyles.comunItem}>
                  <strong>{item.inyectable}</strong>
                  <span>{item.cantidad} indicación(es)</span>
                </div>
              ))}
            </div>
          </Card>
        )}

        <Card title="Filtros" description={`${inyectables.length} registro(s)`}>
          <div className={eStyles.filtrosRapidos}>
            <Button type="button" variant="ghost" size="sm" onClick={() => setFiltros(filtrosIniciales)}>
              Limpiar filtros
            </Button>
          </div>
          <div className={layout.filtrosGrid}>
            <div className={layout.formGroup}>
              <label htmlFor="filtro-estado">Estado</label>
              <select
                id="filtro-estado"
                className={layout.filterSelect}
                value={filtros.estado}
                onChange={(e) => setFiltros({ ...filtros, estado: e.target.value })}
              >
                <option value="">Todos</option>
                <option value="aplicado">Aplicados</option>
                <option value="pendiente">Pendientes</option>
              </select>
            </div>
            <div className={layout.formGroup}>
              <label htmlFor="filtro-desde">Desde</label>
              <input
                id="filtro-desde"
                type="date"
                className={layout.filterInput}
                value={filtros.fecha_desde}
                onChange={(e) => setFiltros({ ...filtros, fecha_desde: e.target.value })}
              />
            </div>
            <div className={layout.formGroup}>
              <label htmlFor="filtro-hasta">Hasta</label>
              <input
                id="filtro-hasta"
                type="date"
                className={layout.filterInput}
                value={filtros.fecha_hasta}
                onChange={(e) => setFiltros({ ...filtros, fecha_hasta: e.target.value })}
              />
            </div>
          </div>
        </Card>

        <Card title="Registros">
          {loading ? (
            <LoadingSpinner message="Cargando historial..." />
          ) : inyectables.length === 0 ? (
            <EmptyState
              icon="📋"
              title="Sin registros"
              message="No hay inyectables con los filtros aplicados."
            />
          ) : (
            <div className={eStyles.inyectablesList}>
              {inyectables.map((item) => (
                <article key={item.inyectable_id} className={eStyles.inyectableCard}>
                  <div className={eStyles.inyectableCardHeader}>
                    <div>
                      <h4>
                        {item.paciente_nombre}{' '}
                        <span className={layout.subtitle}>DNI {item.paciente_dni}</span>
                      </h4>
                      <p className={eStyles.inyectableSub}>
                        Indicado por: <strong>{item.medico_nombre}</strong>
                        {item.enfermero_nombre && (
                          <>
                            {' '}
                            · Aplicado por: <strong>{item.enfermero_nombre}</strong>
                          </>
                        )}
                      </p>
                    </div>
                    <div className={eStyles.badgeRow}>
                      <span className={urgenciaBadgeClass(item.nivel_urgencia)}>
                        {item.nivel_urgencia || '—'}
                      </span>
                      <Badge variant={item.aplicado ? 'success' : 'warning'}>
                        {item.aplicado ? 'Aplicado' : 'Pendiente'}
                      </Badge>
                    </div>
                  </div>

                  <div className={eStyles.inyectableMeta}>
                    <span>
                      <strong>Inyectable:</strong> {item.inyectable}
                    </span>
                    <span>
                      <strong>Dosis:</strong> {item.dosis}
                    </span>
                  </div>

                  {item.observaciones && (
                    <p className={eStyles.obsItalic}>
                      <strong>Observaciones:</strong> {item.observaciones}
                    </p>
                  )}

                  <div className={eStyles.inyectableCardFooter}>
                    <span>Indicado: {formatDate(item.fecha_hora_indicacion)}</span>
                    {item.aplicado && (
                      <span>Aplicado: {formatDate(item.fecha_hora_aplicacion)}</span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </Card>
      </div>
    </AppShell>
  );
};

export default HistorialInyectables;
