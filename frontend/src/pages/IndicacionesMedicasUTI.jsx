import React, { useState, useEffect } from 'react';
import SidebarMedicoUTI from '../components/SidebarMedicoUTI';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Card, StatCard, Button } from '../components/ui';
import uti from '../styles/utiPages.module.css';

const IndicacionesMedicasUTI = () => {
  const [indicaciones, setIndicaciones] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedIndicacion, setSelectedIndicacion] = useState(null);
  const [actionType, setActionType] = useState('');
  const [filtros, setFiltros] = useState({
    estado: 'todos',
    prioridad: 'todas',
    medico: 'todos',
    busqueda: '',
  });

  const [nuevaIndicacion, setNuevaIndicacion] = useState({
    paciente_id: '',
    tipo: '',
    medicamento: '',
    dosis: '',
    frecuencia: '',
    via: '',
    duracion: '',
    observaciones: '',
    prioridad: 'media',
    estado: 'pendiente',
  });

  useEffect(() => {
    const pacientesSimulados = [
      { id: 1, nombre: 'María González', cama: 1, diagnostico: 'Neumonía severa' },
      { id: 2, nombre: 'Juan Pérez', cama: 2, diagnostico: 'Infarto agudo' },
      { id: 3, nombre: 'Carmen López', cama: 3, diagnostico: 'Sepsis' },
    ];

    const indicacionesSimuladas = [
      {
        id: 1,
        paciente: pacientesSimulados[0],
        tipo: 'Medicación',
        medicamento: 'Noradrenalina',
        dosis: '0.1 mcg/kg/min',
        frecuencia: 'Continuo',
        via: 'EV',
        duracion: 'Hasta estabilización',
        observaciones: 'Titular según respuesta hemodinámica',
        prioridad: 'alta',
        estado: 'activa',
        medico: 'Dr. Carlos Ruiz',
        fecha: '2024-01-16 08:30',
        hora: '08:30',
      },
      {
        id: 2,
        paciente: pacientesSimulados[1],
        tipo: 'Medicación',
        medicamento: 'Morfina',
        dosis: '2 mg',
        frecuencia: 'Cada 4 horas',
        via: 'EV',
        duracion: 'Según dolor',
        observaciones: 'Si dolor > 7/10',
        prioridad: 'media',
        estado: 'activa',
        medico: 'Dra. Ana Martínez',
        fecha: '2024-01-16 09:15',
        hora: '09:15',
      },
      {
        id: 3,
        paciente: pacientesSimulados[2],
        tipo: 'Procedimiento',
        medicamento: 'Hemodiálisis',
        dosis: '4 horas',
        frecuencia: 'Diario',
        via: 'Catéter central',
        duracion: 'Hasta mejoría función renal',
        observaciones: 'Monitorear electrolitos',
        prioridad: 'alta',
        estado: 'pendiente',
        medico: 'Dr. Miguel Torres',
        fecha: '2024-01-16 10:00',
        hora: '10:00',
      },
      {
        id: 4,
        paciente: pacientesSimulados[0],
        tipo: 'Medicación',
        medicamento: 'Furosemida',
        dosis: '40 mg',
        frecuencia: 'Cada 12 horas',
        via: 'EV',
        duracion: '3 días',
        observaciones: 'Monitorear función renal',
        prioridad: 'media',
        estado: 'completada',
        medico: 'Dr. Carlos Ruiz',
        fecha: '2024-01-15 14:20',
        hora: '14:20',
      },
    ];

    setPacientes(pacientesSimulados);
    setIndicaciones(indicacionesSimuladas);
  }, []);

  const getPrioridadClass = (prioridad) => {
    if (prioridad === 'alta') return uti.prioridadAlta;
    if (prioridad === 'baja') return uti.prioridadBaja;
    return uti.prioridadMedia;
  };

  const getEstadoIndClass = (estado) => {
    if (estado === 'activa') return uti.indEstadoActiva;
    if (estado === 'completada') return uti.indEstadoCompletada;
    if (estado === 'cancelada') return uti.indEstadoCancelada;
    return uti.indEstadoPendiente;
  };

  const getPrioridadIcon = (prioridad) => {
    if (prioridad === 'alta') return '🔴';
    if (prioridad === 'baja') return '🟢';
    return '🟡';
  };

  const getEstadoIcon = (estado) => {
    if (estado === 'activa') return '▶️';
    if (estado === 'completada') return '✅';
    if (estado === 'cancelada') return '❌';
    return '⏳';
  };

  const indicacionesFiltradas = indicaciones.filter((indicacion) => {
    const matchEstado = filtros.estado === 'todos' || indicacion.estado === filtros.estado;
    const matchPrioridad =
      filtros.prioridad === 'todas' || indicacion.prioridad === filtros.prioridad;
    const matchMedico = filtros.medico === 'todos' || indicacion.medico === filtros.medico;
    const matchBusqueda =
      filtros.busqueda === '' ||
      indicacion.medicamento.toLowerCase().includes(filtros.busqueda.toLowerCase()) ||
      indicacion.paciente.nombre.toLowerCase().includes(filtros.busqueda.toLowerCase()) ||
      indicacion.tipo.toLowerCase().includes(filtros.busqueda.toLowerCase());

    return matchEstado && matchPrioridad && matchMedico && matchBusqueda;
  });

  const handleNuevaIndicacion = () => {
    setActionType('nueva');
    setNuevaIndicacion({
      paciente_id: '',
      tipo: '',
      medicamento: '',
      dosis: '',
      frecuencia: '',
      via: '',
      duracion: '',
      observaciones: '',
      prioridad: 'media',
      estado: 'pendiente',
    });
    setShowModal(true);
  };

  const handleEditarIndicacion = (indicacion) => {
    setActionType('editar');
    setSelectedIndicacion(indicacion);
    setShowModal(true);
  };

  const handleVerIndicacion = (indicacion) => {
    setActionType('ver');
    setSelectedIndicacion(indicacion);
    setShowModal(true);
  };

  const handleCerrarModal = () => {
    setShowModal(false);
    setSelectedIndicacion(null);
    setActionType('');
  };

  const handleGuardarIndicacion = () => {
    if (actionType === 'nueva') {
      const nueva = {
        ...nuevaIndicacion,
        id: indicaciones.length + 1,
        paciente: pacientes.find((p) => p.id === parseInt(nuevaIndicacion.paciente_id, 10)),
        medico: 'Dr. Actual',
        fecha: new Date().toISOString().split('T')[0],
        hora: new Date().toTimeString().slice(0, 5),
      };
      setIndicaciones([...indicaciones, nueva]);
    }
    handleCerrarModal();
  };

  const estadisticas = {
    total: indicaciones.length,
    activas: indicaciones.filter((i) => i.estado === 'activa').length,
    pendientes: indicaciones.filter((i) => i.estado === 'pendiente').length,
    completadas: indicaciones.filter((i) => i.estado === 'completada').length,
  };

  return (
    <AppShell sidebar={<SidebarMedicoUTI />}>
      <div className={layout.container}>
        <PageHeader
          title="Indicaciones médicas UTI"
          subtitle="Gestión de indicaciones médicas para pacientes en Terapia Intensiva"
          actions={
            <Button type="button" onClick={handleNuevaIndicacion}>
              Nueva indicación
            </Button>
          }
        />

        <div className={layout.statsGrid}>
          <StatCard icon="📋" value={estadisticas.total} label="Total indicaciones" />
          <StatCard icon="▶️" value={estadisticas.activas} label="Activas" />
          <StatCard icon="⏳" value={estadisticas.pendientes} label="Pendientes" />
          <StatCard icon="✅" value={estadisticas.completadas} label="Completadas" />
        </div>

        <Card title="Filtros">
          <div className={layout.formGrid}>
            <div className={layout.formGroup}>
              <label>Estado</label>
              <select
                value={filtros.estado}
                onChange={(e) => setFiltros({ ...filtros, estado: e.target.value })}
                className={layout.filterSelect}
              >
                <option value="todos">Todos</option>
                <option value="activa">Activa</option>
                <option value="pendiente">Pendiente</option>
                <option value="completada">Completada</option>
                <option value="cancelada">Cancelada</option>
              </select>
            </div>
            <div className={layout.formGroup}>
              <label>Prioridad</label>
              <select
                value={filtros.prioridad}
                onChange={(e) => setFiltros({ ...filtros, prioridad: e.target.value })}
                className={layout.filterSelect}
              >
                <option value="todas">Todas</option>
                <option value="alta">Alta</option>
                <option value="media">Media</option>
                <option value="baja">Baja</option>
              </select>
            </div>
            <div className={layout.formGroup}>
              <label>Médico</label>
              <select
                value={filtros.medico}
                onChange={(e) => setFiltros({ ...filtros, medico: e.target.value })}
                className={layout.filterSelect}
              >
                <option value="todos">Todos</option>
                <option value="Dr. Carlos Ruiz">Dr. Carlos Ruiz</option>
                <option value="Dra. Ana Martínez">Dra. Ana Martínez</option>
                <option value="Dr. Miguel Torres">Dr. Miguel Torres</option>
              </select>
            </div>
            <div className={layout.formGroup}>
              <label>Búsqueda</label>
              <input
                type="text"
                placeholder="Medicamento, paciente o tipo..."
                value={filtros.busqueda}
                onChange={(e) => setFiltros({ ...filtros, busqueda: e.target.value })}
                className={layout.filterInput}
              />
            </div>
          </div>
        </Card>

        <Card title="Lista de indicaciones">
          <div className={uti.indicacionesList}>
            {indicacionesFiltradas.map((indicacion) => (
              <div key={indicacion.id} className={uti.indicacionCard}>
                <div className={uti.indicacionCardHeader}>
                  <div>
                    <h3>{indicacion.medicamento}</h3>
                    <p className={uti.pacienteSub}>
                      <strong>{indicacion.paciente.nombre}</strong> - Cama #
                      {indicacion.paciente.cama}
                    </p>
                  </div>
                  <div className={uti.badgeRow}>
                    <span className={`${uti.badge} ${getPrioridadClass(indicacion.prioridad)}`}>
                      {getPrioridadIcon(indicacion.prioridad)}{' '}
                      {indicacion.prioridad.toUpperCase()}
                    </span>
                    <span className={`${uti.badge} ${getEstadoIndClass(indicacion.estado)}`}>
                      {getEstadoIcon(indicacion.estado)} {indicacion.estado.toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className={uti.detallesGrid}>
                  <div className={uti.detalleItem}>
                    <span className={uti.detalleLabel}>Tipo</span>
                    <span className={uti.detalleValue}>{indicacion.tipo}</span>
                  </div>
                  <div className={uti.detalleItem}>
                    <span className={uti.detalleLabel}>Dosis</span>
                    <span className={uti.detalleValue}>{indicacion.dosis}</span>
                  </div>
                  <div className={uti.detalleItem}>
                    <span className={uti.detalleLabel}>Frecuencia</span>
                    <span className={uti.detalleValue}>{indicacion.frecuencia}</span>
                  </div>
                  <div className={uti.detalleItem}>
                    <span className={uti.detalleLabel}>Vía</span>
                    <span className={uti.detalleValue}>{indicacion.via}</span>
                  </div>
                  <div className={uti.detalleItem}>
                    <span className={uti.detalleLabel}>Duración</span>
                    <span className={uti.detalleValue}>{indicacion.duracion}</span>
                  </div>
                  <div className={uti.detalleItem}>
                    <span className={uti.detalleLabel}>Médico</span>
                    <span className={uti.detalleValue}>{indicacion.medico}</span>
                  </div>
                </div>

                {indicacion.observaciones && (
                  <p>
                    <strong>Observaciones:</strong> {indicacion.observaciones}
                  </p>
                )}
                <p className={uti.pacienteSub}>
                  {indicacion.fecha} {indicacion.hora}
                </p>

                <div className={uti.cardFooter}>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => handleVerIndicacion(indicacion)}
                  >
                    Ver detalle
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => handleEditarIndicacion(indicacion)}
                  >
                    Editar
                  </Button>
                  {indicacion.estado === 'pendiente' && (
                    <Button type="button" variant="secondary">
                      Activar
                    </Button>
                  )}
                  {indicacion.estado === 'activa' && (
                    <Button type="button" variant="secondary">
                      Completar
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {showModal && (
        <div className={uti.modalOverlay} onClick={handleCerrarModal}>
          <div className={uti.modalPanel} onClick={(e) => e.stopPropagation()}>
            <div className={uti.modalHeader}>
              <h2>
                {actionType === 'nueva' && 'Nueva indicación'}
                {actionType === 'editar' && 'Editar indicación'}
                {actionType === 'ver' && 'Detalle de indicación'}
              </h2>
              <button type="button" className={layout.closeButton} onClick={handleCerrarModal}>
                ×
              </button>
            </div>
            <div className={uti.modalBody}>
              {actionType === 'nueva' && (
                <div className={layout.formGrid}>
                  <div className={layout.formGroup}>
                    <label>Paciente</label>
                    <select
                      value={nuevaIndicacion.paciente_id}
                      onChange={(e) =>
                        setNuevaIndicacion({ ...nuevaIndicacion, paciente_id: e.target.value })
                      }
                      className={layout.formInput}
                    >
                      <option value="">Seleccionar paciente...</option>
                      {pacientes.map((paciente) => (
                        <option key={paciente.id} value={paciente.id}>
                          {paciente.nombre} - Cama #{paciente.cama}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className={layout.formGroup}>
                    <label>Tipo</label>
                    <select
                      value={nuevaIndicacion.tipo}
                      onChange={(e) =>
                        setNuevaIndicacion({ ...nuevaIndicacion, tipo: e.target.value })
                      }
                      className={layout.formInput}
                    >
                      <option value="">Seleccionar tipo...</option>
                      <option value="Medicación">Medicación</option>
                      <option value="Procedimiento">Procedimiento</option>
                      <option value="Examen">Examen</option>
                      <option value="Cuidado">Cuidado</option>
                    </select>
                  </div>
                  <div className={layout.formGroup}>
                    <label>Medicamento / procedimiento</label>
                    <input
                      type="text"
                      value={nuevaIndicacion.medicamento}
                      onChange={(e) =>
                        setNuevaIndicacion({ ...nuevaIndicacion, medicamento: e.target.value })
                      }
                      className={layout.formInput}
                    />
                  </div>
                  <div className={layout.formGroup}>
                    <label>Prioridad</label>
                    <select
                      value={nuevaIndicacion.prioridad}
                      onChange={(e) =>
                        setNuevaIndicacion({ ...nuevaIndicacion, prioridad: e.target.value })
                      }
                      className={layout.formInput}
                    >
                      <option value="baja">Baja</option>
                      <option value="media">Media</option>
                      <option value="alta">Alta</option>
                    </select>
                  </div>
                  <div className={layout.formGroup}>
                    <label>Dosis</label>
                    <input
                      type="text"
                      value={nuevaIndicacion.dosis}
                      onChange={(e) =>
                        setNuevaIndicacion({ ...nuevaIndicacion, dosis: e.target.value })
                      }
                      className={layout.formInput}
                    />
                  </div>
                  <div className={layout.formGroup}>
                    <label>Frecuencia</label>
                    <input
                      type="text"
                      value={nuevaIndicacion.frecuencia}
                      onChange={(e) =>
                        setNuevaIndicacion({ ...nuevaIndicacion, frecuencia: e.target.value })
                      }
                      className={layout.formInput}
                    />
                  </div>
                  <div className={layout.formGroup}>
                    <label>Vía</label>
                    <select
                      value={nuevaIndicacion.via}
                      onChange={(e) =>
                        setNuevaIndicacion({ ...nuevaIndicacion, via: e.target.value })
                      }
                      className={layout.formInput}
                    >
                      <option value="">Seleccionar vía...</option>
                      <option value="EV">Endovenosa</option>
                      <option value="IM">Intramuscular</option>
                      <option value="SC">Subcutánea</option>
                      <option value="VO">Vía oral</option>
                      <option value="OT">Otra</option>
                    </select>
                  </div>
                  <div className={layout.formGroup}>
                    <label>Duración</label>
                    <input
                      type="text"
                      value={nuevaIndicacion.duracion}
                      onChange={(e) =>
                        setNuevaIndicacion({ ...nuevaIndicacion, duracion: e.target.value })
                      }
                      className={layout.formInput}
                    />
                  </div>
                  <div className={layout.formGroup} style={{ gridColumn: '1 / -1' }}>
                    <label>Observaciones</label>
                    <textarea
                      value={nuevaIndicacion.observaciones}
                      onChange={(e) =>
                        setNuevaIndicacion({ ...nuevaIndicacion, observaciones: e.target.value })
                      }
                      className={layout.formTextarea}
                      rows={3}
                    />
                  </div>
                </div>
              )}

              {(actionType === 'editar' || actionType === 'ver') && selectedIndicacion && (
                <div className={uti.detallesGrid}>
                  <div>
                    <h3>Información general</h3>
                    <p>
                      <strong>Paciente:</strong> {selectedIndicacion.paciente.nombre}
                    </p>
                    <p>
                      <strong>Cama:</strong> #{selectedIndicacion.paciente.cama}
                    </p>
                    <p>
                      <strong>Tipo:</strong> {selectedIndicacion.tipo}
                    </p>
                    <p>
                      <strong>Medicamento:</strong> {selectedIndicacion.medicamento}
                    </p>
                  </div>
                  <div>
                    <h3>Dosificación</h3>
                    <p>
                      <strong>Dosis:</strong> {selectedIndicacion.dosis}
                    </p>
                    <p>
                      <strong>Frecuencia:</strong> {selectedIndicacion.frecuencia}
                    </p>
                    <p>
                      <strong>Vía:</strong> {selectedIndicacion.via}
                    </p>
                    <p>
                      <strong>Duración:</strong> {selectedIndicacion.duracion}
                    </p>
                  </div>
                  <div>
                    <h3>Control</h3>
                    <p>
                      <strong>Médico:</strong> {selectedIndicacion.medico}
                    </p>
                    <p>
                      <strong>Fecha:</strong> {selectedIndicacion.fecha}
                    </p>
                    <p>
                      <strong>Hora:</strong> {selectedIndicacion.hora}
                    </p>
                    <p>
                      <strong>Estado:</strong> {selectedIndicacion.estado}
                    </p>
                  </div>
                  {selectedIndicacion.observaciones && (
                    <div style={{ gridColumn: '1 / -1' }}>
                      <h3>Observaciones</h3>
                      <p>{selectedIndicacion.observaciones}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className={uti.modalFooter}>
              <Button type="button" variant="secondary" onClick={handleCerrarModal}>
                {actionType === 'ver' ? 'Cerrar' : 'Cancelar'}
              </Button>
              {actionType !== 'ver' && (
                <Button type="button" onClick={handleGuardarIndicacion}>
                  {actionType === 'nueva' ? 'Crear indicación' : 'Guardar cambios'}
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};

export default IndicacionesMedicasUTI;
