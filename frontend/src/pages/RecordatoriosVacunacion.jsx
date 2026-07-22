import React, { useState, useEffect } from 'react';
import SidebarVacunacion from '../components/SidebarVacunacion';
import Modal from '../components/Modal';
import AppShell, { appLayout as styles } from '../components/layout/AppShell';
import { PageHeader, Card, StatCard, Button, LoadingSpinner, EmptyState } from '../components/ui';
import modalStyles from '../styles/clinicalModal.module.css';
import vStyles from '../styles/vacunacionPages.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const RecordatoriosVacunacion = () => {
  const [proximasDosis, setProximasDosis] = useState([]);
  const [configuracion, setConfiguracion] = useState({
    diasAnticipacion: 3,
    horaEnvio: '09:00',
    mensajePersonalizado: '',
    activo: true,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showConfigModal, setShowConfigModal] = useState(false);

  useEffect(() => {
    fetchProximasDosis();
    fetchConfiguracion();
  }, []);

  const fetchProximasDosis = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/vacunacion/proximas-dosis`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        setProximasDosis(await response.json());
      } else {
        setError('Error al cargar próximas dosis');
      }
    } catch {
      setError('Error al cargar próximas dosis');
    } finally {
      setLoading(false);
    }
  };

  const fetchConfiguracion = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/vacunacion/configuracion-recordatorios`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        setConfiguracion(await response.json());
      }
    } catch (err) {
      console.error('Error al cargar configuración:', err);
    }
  };

  const handleConfigChange = (e) => {
    const { name, value, type, checked } = e.target;
    setConfiguracion((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const guardarConfiguracion = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/vacunacion/configuracion-recordatorios`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(configuracion),
      });

      if (response.ok) {
        setSuccess('Configuración guardada correctamente');
        setShowConfigModal(false);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Error al guardar configuración');
      }
    } catch {
      setError('Error al guardar configuración');
    } finally {
      setLoading(false);
    }
  };

  const enviarRecordatorioManual = async (pacienteId, proximaDosis) => {
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/vacunacion/enviar-recordatorio`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          paciente_id: pacienteId,
          proxima_dosis: proximaDosis,
        }),
      });

      if (response.ok) {
        setSuccess('Recordatorio enviado correctamente');
        fetchProximasDosis();
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Error al enviar recordatorio');
      }
    } catch {
      setError('Error al enviar recordatorio');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('es-AR');
  };

  const diasParaDosis = (fechaDosis) => {
    if (!fechaDosis) return null;
    const hoy = new Date();
    const dosis = new Date(fechaDosis);
    const diffTime = dosis - hoy;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getDiasColor = (dias) => {
    if (dias <= 0) return 'vencido';
    if (dias <= 3) return 'urgente';
    if (dias <= 7) return 'proximo';
    return 'normal';
  };

  const countByDays = (maxDays) =>
    proximasDosis.filter((d) => diasParaDosis(d.proxima_dosis_fecha) <= maxDays).length;

  return (
    <AppShell sidebar={<SidebarVacunacion />}>
      <div className={styles.container}>
        <PageHeader
          title="Recordatorios de Vacunación"
          subtitle="Próximas dosis programadas y envío de recordatorios"
          actions={
            <Button variant="secondary" onClick={() => setShowConfigModal(true)}>
              ⚙️ Configuración
            </Button>
          }
        />

        {error && <p className={styles.errorMessage}>{error}</p>}
        {success && <p className={styles.successMessage}>{success}</p>}

        {loading && !showConfigModal ? (
          <LoadingSpinner message="Cargando próximas dosis..." />
        ) : (
          <>
            <div className={styles.statsGrid}>
              <StatCard icon="📅" value={countByDays(1)} label="Próximas 24 h" />
              <StatCard icon="📆" value={countByDays(7)} label="Esta semana" />
              <StatCard icon="🗓️" value={countByDays(30)} label="Este mes" />
            </div>

            <Card title="Próximas dosis programadas">
              {proximasDosis.length === 0 ? (
                <EmptyState
                  icon="⏰"
                  title="No hay próximas dosis"
                  message="No hay dosis programadas en el sistema"
                />
              ) : (
                <div className={vStyles.dosisGrid}>
                  {proximasDosis.map((dosis) => {
                    const dias = diasParaDosis(dosis.proxima_dosis_fecha);
                    const colorClass = getDiasColor(dias);

                    return (
                      <article
                        key={dosis.id}
                        className={`${vStyles.dosisCard} ${vStyles[colorClass]}`}
                      >
                        <div className={vStyles.dosisHeader}>
                          <h4>{dosis.tipo_vacuna}</h4>
                          <span className={`${vStyles.diasBadge} ${vStyles[colorClass]}`}>
                            {dias <= 0 ? 'Vencida' : `${dias} días`}
                          </span>
                        </div>

                        <div className={vStyles.dosisInfo}>
                          <div><strong>Paciente:</strong> {dosis.nombre_completo}</div>
                          <div><strong>DNI:</strong> {dosis.dni}</div>
                          <div><strong>Teléfono:</strong> {dosis.telefono || 'No registrado'}</div>
                          <div><strong>Fecha:</strong> {formatDate(dosis.proxima_dosis_fecha)}</div>
                          <div>
                            <strong>Dosis anterior:</strong> {formatDate(dosis.fecha_aplicacion)}
                          </div>
                        </div>

                        <div className={vStyles.dosisActions}>
                          {dosis.telefono ? (
                            <Button
                              variant="primary"
                              onClick={() =>
                                enviarRecordatorioManual(dosis.paciente_id, dosis)
                              }
                              disabled={loading}
                            >
                              📱 Enviar recordatorio
                            </Button>
                          ) : (
                            <span className={vStyles.noTelefono}>
                              Sin teléfono registrado
                            </span>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </Card>
          </>
        )}
      </div>

      <Modal
        isOpen={showConfigModal}
        onClose={() => setShowConfigModal(false)}
        size="large"
      >
        <div className={modalStyles.panel}>
          <div className={modalStyles.header}>
            <h2 className={modalStyles.title}>
              <span className={modalStyles.titleIcon}>⚙️</span>
              Configuración de recordatorios
            </h2>
            <button
              type="button"
              className={modalStyles.closeBtn}
              onClick={() => setShowConfigModal(false)}
              aria-label="Cerrar"
            >
              ✕
            </button>
          </div>

          <form onSubmit={guardarConfiguracion}>
            <div className={modalStyles.body}>
              <div className={styles.formGroup} style={{ marginBottom: 'var(--space-4)' }}>
                <label>
                  <input
                    type="checkbox"
                    name="activo"
                    checked={configuracion.activo}
                    onChange={handleConfigChange}
                  />{' '}
                  Activar recordatorios automáticos
                </label>
              </div>

              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label htmlFor="diasAnticipacion">Días de anticipación</label>
                  <input
                    id="diasAnticipacion"
                    type="number"
                    name="diasAnticipacion"
                    value={configuracion.diasAnticipacion}
                    onChange={handleConfigChange}
                    min="1"
                    max="30"
                    className={styles.filterInput}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="horaEnvio">Hora de envío</label>
                  <input
                    id="horaEnvio"
                    type="time"
                    name="horaEnvio"
                    value={configuracion.horaEnvio}
                    onChange={handleConfigChange}
                    className={styles.filterInput}
                  />
                </div>
              </div>

              <div className={styles.formGroup} style={{ marginTop: 'var(--space-4)' }}>
                <label htmlFor="mensajePersonalizado">Mensaje personalizado (opcional)</label>
                <textarea
                  id="mensajePersonalizado"
                  name="mensajePersonalizado"
                  value={configuracion.mensajePersonalizado}
                  onChange={handleConfigChange}
                  placeholder="Mensaje adicional para el recordatorio..."
                  className={styles.formTextarea}
                  rows={3}
                />
                <p className={vStyles.hint}>
                  Variables: [NOMBRE], [VACUNA], [FECHA], [HOSPITAL]
                </p>
              </div>

              <div style={{ marginTop: 'var(--space-4)' }}>
                <p className={vStyles.previewLabel}>Vista previa del mensaje</p>
                <div className={vStyles.messagePreview}>
                  📅 Recordatorio de Vacunación
                  <br />
                  Hola [NOMBRE], le recordamos que tiene programada su próxima dosis de [VACUNA]
                  para el [FECHA].
                  <br />
                  {configuracion.mensajePersonalizado && (
                    <>
                      {configuracion.mensajePersonalizado}
                      <br />
                    </>
                  )}
                  🏥 Hospital Eva Perón
                  <br />
                  📞 Para reprogramar: 2281-123456
                </div>
              </div>
            </div>

            <div className={modalStyles.footer}>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setShowConfigModal(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Guardando...' : 'Guardar configuración'}
              </Button>
            </div>
          </form>
        </div>
      </Modal>
    </AppShell>
  );
};

export default RecordatoriosVacunacion;
