import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import SidebarMedicoGuardia from '../components/SidebarMedicoGuardia';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Card, Button, LoadingSpinner, EmptyState, Badge } from '../components/ui';
import { urgenciaBadgeClass } from '../utils/enfermeriaGuardiaUi';
import mgStyles from '../styles/medicoGuardiaPages.module.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const IndicacionesMedicoGuardia = () => {
  const { ingresoId } = useParams();
  const navigate = useNavigate();

  const [paciente, setPaciente] = useState(null);
  const [signosVitales, setSignosVitales] = useState(null);
  const [inyectables, setInyectables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formulario, setFormulario] = useState({
    inyectable: '',
    dosis: '',
    observaciones: '',
    destino_paciente: '',
  });

  const cargarInyectables = useCallback(async () => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API}/medico-guardia/inyectables/${ingresoId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.ok) {
      const data = await response.json();
      setInyectables(data.inyectables || []);
    }
  }, [ingresoId]);

  const cargarDatos = useCallback(async () => {
    if (!ingresoId) return;
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const signosRes = await fetch(`${API}/medico-guardia/signos-vitales/${ingresoId}`, {
        headers,
      });
      if (signosRes.ok) {
        const data = await signosRes.json();
        setSignosVitales(data.signosVitales);
      }

      const pacRes = await fetch(`${API}/medico-guardia/paciente/${ingresoId}`, { headers });
      if (pacRes.ok) {
        const data = await pacRes.json();
        setPaciente(data.paciente);
      } else {
        setError('Error al cargar datos del paciente');
      }

      await cargarInyectables();
    } catch {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  }, [ingresoId, cargarInyectables]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formulario.inyectable || !formulario.dosis || !formulario.destino_paciente) {
      setError('Inyectable, dosis y destino del paciente son obligatorios');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/medico-guardia/inyectables/${ingresoId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formulario),
      });

      if (response.ok) {
        setFormulario({
          inyectable: '',
          dosis: '',
          observaciones: '',
          destino_paciente: '',
        });
        setSuccess('Indicación registrada correctamente');
        await cargarInyectables();
      } else {
        const data = await response.json().catch(() => ({}));
        setError(data.message || 'Error al registrar indicación');
      }
    } catch {
      setError('Error de conexión');
    }
  };

  const handleInputChange = (e) => {
    setFormulario({ ...formulario, [e.target.name]: e.target.value });
  };

  if (loading) {
    return (
      <AppShell sidebar={<SidebarMedicoGuardia />}>
        <div className={layout.container}>
          <LoadingSpinner message="Cargando datos del paciente..." />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell sidebar={<SidebarMedicoGuardia />}>
      <div className={layout.container}>
        <PageHeader
          title="Indicaciones médicas"
          subtitle="Inyectables y destino del paciente en guardia"
          actions={
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/medico-guardia/dashboard')}
            >
              Volver al dashboard
            </Button>
          }
        />

        {error && <p className={layout.errorMessage}>{error}</p>}
        {success && <p className={layout.successMessage}>{success}</p>}

        {paciente && (
          <Card title="Paciente">
            <div className={mgStyles.pacienteResumen}>
              <div>
                <strong>Nombre:</strong> {paciente.nombre_completo}
              </div>
              <div>
                <strong>Edad:</strong> {paciente.edad} años
              </div>
              <div>
                <strong>Motivo:</strong> {paciente.motivo_consulta}
              </div>
              <div>
                <strong>Urgencia:</strong>{' '}
                <span className={urgenciaBadgeClass(paciente.nivel_urgencia)}>
                  {paciente.nivel_urgencia}
                </span>
              </div>
            </div>
          </Card>
        )}

        {signosVitales && (
          <Card
            title="Signos vitales"
            description={`Registrados: ${new Date(signosVitales.fecha_hora_registro).toLocaleString('es-AR')}`}
          >
            <div className={mgStyles.signosGrid}>
              <div className={mgStyles.signoItem}>
                <span className={mgStyles.signoLabel}>Presión</span>
                <span className={mgStyles.signoValue}>
                  {signosVitales.presion_sistolica}/{signosVitales.presion_diastolica} mmHg
                </span>
              </div>
              <div className={mgStyles.signoItem}>
                <span className={mgStyles.signoLabel}>Temperatura</span>
                <span className={mgStyles.signoValue}>{signosVitales.temperatura} °C</span>
              </div>
              <div className={mgStyles.signoItem}>
                <span className={mgStyles.signoLabel}>Sat. O₂</span>
                <span className={mgStyles.signoValue}>{signosVitales.saturacion_o2}%</span>
              </div>
            </div>
            {signosVitales.observaciones && (
              <p className={mgStyles.metaMuted} style={{ marginTop: 'var(--space-4)' }}>
                <strong>Observaciones:</strong> {signosVitales.observaciones}
              </p>
            )}
          </Card>
        )}

        <Card title="Nueva indicación" description="Enfermería aplicará el inyectable indicado">
          <form onSubmit={handleSubmit}>
            <div className={layout.filtrosGrid}>
              <div className={layout.formGroup}>
                <label htmlFor="inyectable">Inyectable *</label>
                <input
                  id="inyectable"
                  name="inyectable"
                  className={layout.formInput}
                  value={formulario.inyectable}
                  onChange={handleInputChange}
                  placeholder="Ej. Paracetamol"
                  required
                />
              </div>
              <div className={layout.formGroup}>
                <label htmlFor="dosis">Dosis *</label>
                <input
                  id="dosis"
                  name="dosis"
                  className={layout.formInput}
                  value={formulario.dosis}
                  onChange={handleInputChange}
                  placeholder="Ej. 1 ampolla"
                  required
                />
              </div>
            </div>

            <div className={layout.formGroup}>
              <label htmlFor="observaciones">Observaciones</label>
              <textarea
                id="observaciones"
                name="observaciones"
                className={layout.formTextarea}
                rows={3}
                value={formulario.observaciones}
                onChange={handleInputChange}
              />
            </div>

            <div className={layout.formGroup}>
              <label htmlFor="destino_paciente">Destino del paciente *</label>
              <select
                id="destino_paciente"
                name="destino_paciente"
                className={layout.filterSelect}
                value={formulario.destino_paciente}
                onChange={handleInputChange}
                required
              >
                <option value="">Seleccionar destino...</option>
                <option value="alta">Alta médica</option>
                <option value="observacion">Observación</option>
                <option value="internado">Internado</option>
                <option value="fallecido">Fallecido</option>
              </select>
            </div>

            <div className={layout.formActions}>
              <Button type="submit" variant="primary">
                Registrar indicación
              </Button>
            </div>
          </form>
        </Card>

        <Card
          title="Historial de indicaciones"
          description={`${inyectables.length} indicación(es)`}
        >
          {inyectables.length === 0 ? (
            <EmptyState
              icon="💉"
              title="Sin indicaciones"
              message="Aún no hay indicaciones para este ingreso."
            />
          ) : (
            <div className={mgStyles.inyectablesList}>
              {inyectables.map((item) => (
                <article key={item.id} className={mgStyles.inyectableCard}>
                  <div className={mgStyles.inyectableHeader}>
                    <div>
                      <h4>{item.inyectable}</h4>
                      <span className={mgStyles.dosisTag}>{item.dosis}</span>
                    </div>
                    <Badge variant={item.aplicado ? 'success' : 'warning'}>
                      {item.aplicado ? 'Aplicado' : 'Pendiente'}
                    </Badge>
                  </div>
                  {item.observaciones && (
                    <p className={mgStyles.metaMuted}>{item.observaciones}</p>
                  )}
                  <div className={mgStyles.inyectableFooter}>
                    <span>
                      Indicado: {new Date(item.fecha_hora_indicacion).toLocaleString('es-AR')}
                    </span>
                    {item.aplicado && item.fecha_hora_aplicacion && (
                      <span>
                        Aplicado:{' '}
                        {new Date(item.fecha_hora_aplicacion).toLocaleString('es-AR')}
                      </span>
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

export default IndicacionesMedicoGuardia;
