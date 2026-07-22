import React, { useState, useEffect } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import SidebarImagenes from '../components/SidebarImagenes';
import AppShell, { appLayout as styles } from '../components/layout/AppShell';
import { PageHeader, Card, LoadingSpinner, EmptyState, Button } from '../components/ui';
import { getEstudioBySlug, getEstudioIcon } from '../constants/imagenesEstudios';
import { notifyImagenesOrdenesUpdated } from '../utils/imagenesEvents';
import iStyles from '../styles/imagenesPages.module.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const ListadoEstudioImagen = () => {
  const { slug } = useParams();
  const estudio = getEstudioBySlug(slug);

  const [ordenes, setOrdenes] = useState([]);
  const [turnos, setTurnos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [actualizandoId, setActualizandoId] = useState(null);

  const [modalTurno, setModalTurno] = useState(null);
  const [fechaTurno, setFechaTurno] = useState('');
  const [horaTurno, setHoraTurno] = useState('');

  useEffect(() => {
    if (estudio) {
      cargarListado();
    }
  }, [estudio, filtroEstado]);

  const cargarListado = async () => {
    if (!estudio) return;
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      const params = new URLSearchParams({ tipo_estudio: estudio.tipo });
      if (filtroEstado) params.append('estado', filtroEstado);

      const [listadoRes, ordenesRes, turnosRes] = await Promise.all([
        fetch(`${API}/ordenes-imagenes/imagenes/listado?${params}`, { headers }),
        fetch(`${API}/ordenes-imagenes/imagenes?${params}`, { headers }),
        fetch(`${API}/imagenes/turnos?${params}`, { headers }),
      ]);

      if (listadoRes.ok) {
        const data = await listadoRes.json();
        setOrdenes(data.ordenes || []);
        setTurnos(data.turnos || []);
      } else if (ordenesRes.ok || turnosRes.ok) {
        setOrdenes(ordenesRes.ok ? await ordenesRes.json() : []);
        setTurnos(turnosRes.ok ? await turnosRes.json() : []);
      } else {
        setError('Error al cargar el listado');
      }
    } catch {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const abrirModalTurno = (orden) => {
    setModalTurno(orden);
    setFechaTurno('');
    setHoraTurno('');
  };

  const cerrarModalTurno = () => {
    setModalTurno(null);
    setFechaTurno('');
    setHoraTurno('');
  };

  const asignarTurno = async (e) => {
    e.preventDefault();
    if (!modalTurno || !fechaTurno || !horaTurno) return;

    setActualizandoId(modalTurno.id);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${API}/ordenes-imagenes/imagenes/${modalTurno.id}/asignar-turno`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ fecha_turno: fechaTurno, hora_turno: horaTurno }),
        }
      );
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        cerrarModalTurno();
        await cargarListado();
        notifyImagenesOrdenesUpdated();
      } else {
        alert(data.message || 'No se pudo asignar el turno');
      }
    } catch {
      alert('Error de conexión');
    } finally {
      setActualizandoId(null);
    }
  };

  const marcarUrgencia = async (ordenId) => {
    if (!confirm('¿Confirma que el estudio se realizará AHORA por urgencia?')) return;

    setActualizandoId(ordenId);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${API}/ordenes-imagenes/imagenes/${ordenId}/urgencia-inmediata`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        await cargarListado();
        notifyImagenesOrdenesUpdated();
      } else {
        alert(data.message || 'No se pudo registrar la urgencia');
      }
    } catch {
      alert('Error de conexión');
    } finally {
      setActualizandoId(null);
    }
  };

  const marcarCompletada = async (ordenId) => {
    setActualizandoId(ordenId);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/ordenes-imagenes/imagenes/${ordenId}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ estado: 'completada' }),
      });

      if (response.ok) {
        await cargarListado();
        notifyImagenesOrdenesUpdated();
      } else {
        const data = await response.json().catch(() => ({}));
        alert(data.message || 'No se pudo completar la orden');
      }
    } catch {
      alert('Error de conexión');
    } finally {
      setActualizandoId(null);
    }
  };

  const formatFecha = (fecha) => {
    if (!fecha) return '—';
    try {
      return new Date(fecha).toLocaleString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return fecha;
    }
  };

  const formatTurnoProgramado = (orden) => {
    if (!orden.fecha_programada) return '—';
    const hora = orden.hora_programada
      ? String(orden.hora_programada).slice(0, 5)
      : '';
    const fecha = new Date(orden.fecha_programada).toLocaleDateString('es-AR');
    return `${fecha} ${hora}`.trim();
  };

  const labelEstado = (estado) => {
    const map = {
      pendiente: 'Pendiente de turno',
      programado: 'Turno asignado',
      en_proceso: 'Urgencia / en sala',
      completada: 'Completada',
      cancelada: 'Cancelada',
    };
    return map[estado] || estado?.replace(/_/g, ' ') || '—';
  };

  const claseEstado = (estado) => {
    if (estado === 'pendiente') return iStyles.estadoPendiente;
    if (estado === 'programado') return iStyles.estadoProgramado;
    if (estado === 'en_proceso') return iStyles.estadoEnProceso;
    if (estado === 'completada') return iStyles.estadoCompletada;
    if (estado === 'cancelada') return iStyles.estadoCancelada;
    return '';
  };

  const puedeCompletar = (estado) =>
    estado === 'programado' || estado === 'en_proceso';

  const pendientesProgramar = ordenes.filter((o) => o.estado === 'pendiente');

  if (!estudio) {
    return <Navigate to="/imagenes/dashboard" replace />;
  }

  const totalItems = ordenes.length + turnos.length;

  return (
    <AppShell sidebar={<SidebarImagenes />}>
      <div className={styles.container}>
        <PageHeader
          title={`${estudio.icon} ${estudio.label}`}
          subtitle="El médico solicita el estudio; recepción asigna fecha/hora o marca urgencia. Luego figura en worklist del equipo."
        />

        <Card
          title="Filtros"
          description={`${totalItems} registro(s) — ${pendientesProgramar.length} sin turno, ${ordenes.length} solicitud(es) médicas, ${turnos.length} turno(s) solo recepción`}
        >
          <div className={styles.filtrosGrid}>
            <div className={styles.formGroup}>
              <label>Estado</label>
              <select
                className={styles.filterSelect}
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
              >
                <option value="">Todos</option>
                <option value="pendiente">Pendiente de turno</option>
                <option value="programado">Turno asignado</option>
                <option value="en_proceso">Urgencia / en sala</option>
                <option value="completada">Completada</option>
                <option value="cancelada">Cancelada</option>
                <option value="confirmado">Confirmado (turnos recepción)</option>
                <option value="completado">Completado (turnos)</option>
              </select>
            </div>
          </div>
        </Card>

        {loading ? (
          <LoadingSpinner message="Cargando órdenes y turnos..." />
        ) : error ? (
          <p className={styles.errorMessage}>{error}</p>
        ) : (
          <>
            <Card
              title="Solicitudes de médicos"
              description="Paso 1: asignar turno o urgencia. Paso 2: cuando el estudio esté hecho, marcar completada."
            >
              {ordenes.length === 0 ? (
                <EmptyState
                  icon={getEstudioIcon(estudio.tipo)}
                  title="Sin solicitudes"
                  message="No hay pedidos de este tipo con los filtros aplicados"
                />
              ) : (
                <div className={styles.tableContainer}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Paciente</th>
                        <th>Médico</th>
                        <th>Solicitud</th>
                        <th>Turno / agenda</th>
                        <th>Estado</th>
                        <th>Observaciones</th>
                        <th>Gestión</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ordenes.map((o) => (
                        <tr key={`orden-${o.id}`}>
                          <td>
                            <strong>{o.paciente_nombre}</strong>
                            {o.paciente_dni && (
                              <div className={styles.subtitle}>DNI {o.paciente_dni}</div>
                            )}
                          </td>
                          <td>{o.medico_nombre || '—'}</td>
                          <td>{formatFecha(o.created_at)}</td>
                          <td>
                            {formatTurnoProgramado(o)}
                            {o.es_urgencia && (
                              <span className={iStyles.urgenciaBadge}>URGENTE</span>
                            )}
                          </td>
                          <td>
                            <span className={claseEstado(o.estado)}>
                              {labelEstado(o.estado)}
                            </span>
                          </td>
                          <td>{o.observaciones_clinicas || '—'}</td>
                          <td>
                            <div className={iStyles.ordenActions}>
                              {o.estado === 'pendiente' && (
                                <>
                                  <Button
                                    type="button"
                                    variant="primary"
                                    size="sm"
                                    disabled={actualizandoId === o.id}
                                    onClick={() => abrirModalTurno(o)}
                                  >
                                    Asignar turno
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="secondary"
                                    size="sm"
                                    disabled={actualizandoId === o.id}
                                    onClick={() => marcarUrgencia(o.id)}
                                  >
                                    Urgencia ahora
                                  </Button>
                                </>
                              )}
                              {puedeCompletar(o.estado) && (
                                <Button
                                  type="button"
                                  variant="primary"
                                  size="sm"
                                  disabled={actualizandoId === o.id}
                                  onClick={() => marcarCompletada(o.id)}
                                >
                                  {actualizandoId === o.id ? '...' : 'Completar'}
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>

            <Card
              title="Turnos cargados solo en recepción"
              description="Pacientes sin solicitud digital previa (orden en papel / mostrador). Para pedidos médicos use la tabla de arriba."
            >
              {turnos.length === 0 ? (
                <EmptyState
                  icon="📅"
                  title="Sin turnos sueltos"
                  message="No hay turnos de mostrador de este tipo"
                />
              ) : (
                <div className={styles.tableContainer}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Paciente</th>
                        <th>Fecha / Hora</th>
                        <th>Médico solicitante</th>
                        <th>Estado</th>
                        <th>Orden escaneada</th>
                      </tr>
                    </thead>
                    <tbody>
                      {turnos.map((t) => (
                        <tr key={`turno-${t.id}`}>
                          <td>
                            <strong>{t.paciente_nombre}</strong>
                            {t.paciente_dni && (
                              <div className={styles.subtitle}>DNI {t.paciente_dni}</div>
                            )}
                          </td>
                          <td>
                            {t.fecha_turno} {t.hora_turno}
                          </td>
                          <td>{t.medico_solicitante || t.profesional_nombre || '—'}</td>
                          <td>{t.estado}</td>
                          <td>
                            {t.orden_escaneada ? (
                              <a
                                href={`${API.replace(/\/api\/?$/, '')}/${t.orden_escaneada}`}
                                target="_blank"
                                rel="noreferrer"
                                className={iStyles.ordenEscaneadaLink}
                              >
                                Ver orden
                              </a>
                            ) : (
                              '—'
                            )}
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

      {modalTurno && (
        <div className={iStyles.modalOverlay} role="dialog" aria-modal="true">
          <form className={iStyles.modalCard} onSubmit={asignarTurno}>
            <h3>Asignar turno</h3>
            <p>
              <strong>{modalTurno.paciente_nombre}</strong>
              {modalTurno.paciente_dni ? ` — DNI ${modalTurno.paciente_dni}` : ''}
              <br />
              El paciente figurará en la worklist del equipo para la fecha indicada.
            </p>
            <div className={iStyles.modalFields}>
              <div className={styles.formGroup}>
                <label htmlFor="fecha-turno-orden">Fecha del estudio</label>
                <input
                  id="fecha-turno-orden"
                  type="date"
                  className={styles.formInput}
                  value={fechaTurno}
                  onChange={(e) => setFechaTurno(e.target.value)}
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label htmlFor="hora-turno-orden">Hora</label>
                <input
                  id="hora-turno-orden"
                  type="time"
                  className={styles.formInput}
                  value={horaTurno}
                  onChange={(e) => setHoraTurno(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className={iStyles.modalActions}>
              <Button type="button" variant="secondary" onClick={cerrarModalTurno}>
                Cancelar
              </Button>
              <Button type="submit" variant="primary" disabled={actualizandoId === modalTurno.id}>
                {actualizandoId === modalTurno.id ? 'Guardando...' : 'Confirmar turno'}
              </Button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
};

export default ListadoEstudioImagen;
