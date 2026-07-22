import React, { useState, useEffect, useCallback } from 'react';
import SidebarEnfermeriaGuardia from '../components/SidebarEnfermeriaGuardia';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Card, StatCard, Button, LoadingSpinner, EmptyState } from '../components/ui';
import { urgenciaBadgeClass } from '../utils/enfermeriaGuardiaUi';
import eStyles from '../styles/enfermeriaGuardiaPages.module.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const InyectablesPendientes = () => {
  const [inyectables, setInyectables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  const cargarInyectablesPendientes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/enfermeria-guardia/inyectables-pendientes`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setInyectables(data.inyectables || []);
      } else {
        setError('Error al cargar los inyectables pendientes');
      }
    } catch {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarInyectablesPendientes();
  }, [cargarInyectablesPendientes]);

  const aplicarInyectable = async (inyectableId) => {
    if (!window.confirm('¿Marcar este inyectable como aplicado?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${API}/enfermeria-guardia/inyectables/${inyectableId}/aplicar`,
        {
          method: 'PUT',
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (response.ok) {
        setMensaje('Inyectable aplicado correctamente');
        cargarInyectablesPendientes();
      } else {
        const data = await response.json().catch(() => ({}));
        setMensaje(data.message || 'Error al aplicar el inyectable');
      }
    } catch {
      setMensaje('Error de conexión');
    }
  };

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
          title="Inyectables pendientes"
          subtitle="Indicaciones del médico de guardia por aplicar"
          actions={
            <Button type="button" variant="secondary" onClick={cargarInyectablesPendientes}>
              Actualizar
            </Button>
          }
        />

        {error && <p className={layout.errorMessage}>{error}</p>}
        {mensaje && (
          <p
            className={
              mensaje.toLowerCase().includes('error')
                ? layout.errorMessage
                : layout.successMessage
            }
          >
            {mensaje}
          </p>
        )}

        <div className={layout.statsGrid}>
          <StatCard icon="💉" value={loading ? '—' : inyectables.length} label="Pendientes de aplicación" />
        </div>

        <Card title="Lista de pendientes" description="Marcá como aplicado cuando se administre">
          {loading ? (
            <LoadingSpinner message="Cargando inyectables..." />
          ) : inyectables.length === 0 ? (
            <EmptyState
              icon="💉"
              title="Sin inyectables pendientes"
              message="Todas las indicaciones fueron aplicadas."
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
                      </p>
                    </div>
                    <span className={urgenciaBadgeClass(item.nivel_urgencia)}>
                      {item.nivel_urgencia || '—'}
                    </span>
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
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => aplicarInyectable(item.inyectable_id)}
                    >
                      Marcar aplicado
                    </Button>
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

export default InyectablesPendientes;
