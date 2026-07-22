import React, { useState, useEffect, useCallback } from 'react';
import SidebarImagenes from '../components/SidebarImagenes';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Card, Button, LoadingSpinner, EmptyState } from '../components/ui';
import {
  ESTUDIOS_IMAGEN,
  getEstudioIcon,
  getEstudioLabel,
} from '../constants/imagenesEstudios';
import { IMAGENES_ORDENES_UPDATED } from '../utils/imagenesEvents';
import iStyles from '../styles/imagenesPages.module.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const filtrosIniciales = {
  fecha: '',
  fecha_desde: '',
  fecha_hasta: '',
  estado: '',
  tipo_estudio: '',
  origen: '',
  busqueda: '',
};

const RegistroAgendaImagenes = () => {
  const [registros, setRegistros] = useState([]);
  const [resumen, setResumen] = useState({ total: 0, turnos: 0, solicitudes_pendientes: 0 });
  const [filtros, setFiltros] = useState(filtrosIniciales);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const cargarRegistro = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      Object.entries(filtros).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });

      const response = await fetch(`${API}/imagenes/registro-estudios?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setRegistros(data.registros || []);
        setResumen(data.resumen || { total: 0, turnos: 0, solicitudes_pendientes: 0 });
      } else {
        setError('Error al cargar el registro');
        setRegistros([]);
      }
    } catch {
      setError('Error de conexión');
      setRegistros([]);
    } finally {
      setLoading(false);
    }
  }, [filtros]);

  useEffect(() => {
    cargarRegistro();
    window.addEventListener(IMAGENES_ORDENES_UPDATED, cargarRegistro);
    return () => window.removeEventListener(IMAGENES_ORDENES_UPDATED, cargarRegistro);
  }, [cargarRegistro]);

  const setFechaRapida = (tipo) => {
    const hoy = new Date();
    const toISO = (d) => d.toISOString().slice(0, 10);

    if (tipo === 'hoy') {
      setFiltros({ ...filtros, fecha: toISO(hoy), fecha_desde: '', fecha_hasta: '' });
      return;
    }
    if (tipo === 'ayer') {
      const ayer = new Date(hoy);
      ayer.setDate(ayer.getDate() - 1);
      setFiltros({ ...filtros, fecha: toISO(ayer), fecha_desde: '', fecha_hasta: '' });
      return;
    }
    if (tipo === 'semana') {
      const inicio = new Date(hoy);
      inicio.setDate(inicio.getDate() - 6);
      setFiltros({
        ...filtros,
        fecha: '',
        fecha_desde: toISO(inicio),
        fecha_hasta: toISO(hoy),
      });
    }
  };

  const limpiarFiltros = () => setFiltros(filtrosIniciales);

  const formatFecha = (fecha) => {
    if (!fecha) return '—';
    try {
      return new Date(fecha).toLocaleDateString('es-AR');
    } catch {
      return fecha;
    }
  };

  const formatHora = (hora) => {
    if (!hora) return '—';
    return String(hora).slice(0, 5);
  };

  const labelOrigen = (origen) => {
    const map = {
      recepcion: 'Recepción',
      solicitud_medica: 'Solicitud médica',
      urgencia: 'Urgencia',
    };
    return map[origen] || origen;
  };

  const labelEstado = (row) => {
    if (row.tipo_registro === 'solicitud') {
      return 'Pendiente de turno';
    }
    if (row.estado_orden && row.estado_orden !== row.estado_turno) {
      return `${row.estado_turno || ''} / ${row.estado_orden}`.replace(/^ \/ | \/ $/g, '');
    }
    return row.estado_turno || row.estado_orden || '—';
  };

  const claseEstadoFila = (row) => {
    const e = row.estado_orden || row.estado_turno;
    if (e === 'pendiente') return iStyles.estadoPendiente;
    if (e === 'programado' || e === 'confirmado') return iStyles.estadoProgramado;
    if (e === 'en_proceso') return iStyles.estadoEnProceso;
    if (e === 'completada' || e === 'completado') return iStyles.estadoCompletada;
    if (e === 'cancelada' || e === 'cancelado') return iStyles.estadoCancelada;
    return '';
  };

  return (
    <AppShell sidebar={<SidebarImagenes />}>
      <div className={layout.container}>
        <PageHeader
          title="Registro de estudios"
          subtitle="Historial de turnos programados, urgencias y solicitudes médicas pendientes de agenda"
        />

        <Card
          title="Filtros"
          description={`${resumen.total} registro(s) — ${resumen.turnos} turno(s), ${resumen.solicitudes_pendientes} solicitud(es) sin fecha`}
        >
          <div className={iStyles.filtrosRapidos}>
            <Button type="button" variant="secondary" size="sm" onClick={() => setFechaRapida('hoy')}>
              Hoy
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => setFechaRapida('ayer')}>
              Ayer
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => setFechaRapida('semana')}>
              Últimos 7 días
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={limpiarFiltros}>
              Limpiar filtros
            </Button>
          </div>

          <div className={`${layout.filtrosGrid} ${iStyles.registroFiltrosGrid}`}>
            <div className={layout.formGroup}>
              <label>Día exacto</label>
              <input
                type="date"
                className={layout.filterInput}
                value={filtros.fecha}
                onChange={(e) =>
                  setFiltros({
                    ...filtros,
                    fecha: e.target.value,
                    fecha_desde: '',
                    fecha_hasta: '',
                  })
                }
              />
            </div>
            <div className={layout.formGroup}>
              <label>Desde</label>
              <input
                type="date"
                className={layout.filterInput}
                value={filtros.fecha_desde}
                onChange={(e) =>
                  setFiltros({ ...filtros, fecha_desde: e.target.value, fecha: '' })
                }
              />
            </div>
            <div className={layout.formGroup}>
              <label>Hasta</label>
              <input
                type="date"
                className={layout.filterInput}
                value={filtros.fecha_hasta}
                onChange={(e) =>
                  setFiltros({ ...filtros, fecha_hasta: e.target.value, fecha: '' })
                }
              />
            </div>
            <div className={layout.formGroup}>
              <label>Tipo de estudio</label>
              <select
                className={layout.filterSelect}
                value={filtros.tipo_estudio}
                onChange={(e) => setFiltros({ ...filtros, tipo_estudio: e.target.value })}
              >
                <option value="">Todos</option>
                {ESTUDIOS_IMAGEN.map((e) => (
                  <option key={e.tipo} value={e.tipo}>
                    {e.label}
                  </option>
                ))}
              </select>
            </div>
            <div className={layout.formGroup}>
              <label>Estado</label>
              <select
                className={layout.filterSelect}
                value={filtros.estado}
                onChange={(e) => setFiltros({ ...filtros, estado: e.target.value })}
              >
                <option value="">Todos</option>
                <option value="pendiente">Pendiente</option>
                <option value="confirmado">Confirmado</option>
                <option value="programado">Programado (orden)</option>
                <option value="en_proceso">En proceso / urgencia</option>
                <option value="completado">Completado (turno)</option>
                <option value="completada">Completada (orden)</option>
                <option value="cancelado">Cancelado</option>
                <option value="cancelada">Cancelada</option>
              </select>
            </div>
            <div className={layout.formGroup}>
              <label>Origen</label>
              <select
                className={layout.filterSelect}
                value={filtros.origen}
                onChange={(e) => setFiltros({ ...filtros, origen: e.target.value })}
              >
                <option value="">Todos</option>
                <option value="recepcion">Solo recepción</option>
                <option value="solicitud_medica">Solicitud médica</option>
                <option value="urgencia">Urgencia</option>
              </select>
            </div>
            <div className={layout.formGroup}>
              <label>Buscar paciente</label>
              <input
                type="text"
                className={layout.filterInput}
                placeholder="Nombre o DNI (mín. 2 caracteres)"
                value={filtros.busqueda}
                onChange={(e) => setFiltros({ ...filtros, busqueda: e.target.value })}
              />
            </div>
          </div>
        </Card>

        <Card title="Registro" description="Se actualiza al crear turnos, asignar solicitudes médicas o completar estudios">
          {error && <p className={layout.errorMessage}>{error}</p>}

          {loading ? (
            <LoadingSpinner message="Cargando registro..." />
          ) : registros.length === 0 ? (
            <EmptyState
              icon="📋"
              title="Sin registros"
              message="No hay datos con los filtros aplicados. Probá ampliar el rango de fechas."
            />
          ) : (
            <div className={layout.tableContainer}>
              <table className={layout.table}>
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Hora</th>
                    <th>Paciente</th>
                    <th>DNI</th>
                    <th>Estudio</th>
                    <th>Origen</th>
                    <th>Médico</th>
                    <th>Estado</th>
                    <th>Observaciones</th>
                    <th>Registrado</th>
                  </tr>
                </thead>
                <tbody>
                  {registros.map((row) => (
                    <tr
                      key={`${row.tipo_registro}-${row.turno_id || row.orden_id}`}
                    >
                      <td>{formatFecha(row.fecha)}</td>
                      <td>{formatHora(row.hora)}</td>
                      <td>
                        <strong>{row.paciente_nombre}</strong>
                        {row.es_urgencia && (
                          <span className={iStyles.urgenciaBadge}>URGENTE</span>
                        )}
                      </td>
                      <td>{row.paciente_dni || '—'}</td>
                      <td>
                        {getEstudioIcon(row.tipo_estudio)}{' '}
                        {getEstudioLabel(row.tipo_estudio)}
                      </td>
                      <td>{labelOrigen(row.origen)}</td>
                      <td>{row.medico_solicitante || '—'}</td>
                      <td>
                        <span className={claseEstadoFila(row)}>{labelEstado(row)}</span>
                      </td>
                      <td>{row.observaciones || '—'}</td>
                      <td>{formatFecha(row.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </AppShell>
  );
};

export default RegistroAgendaImagenes;
