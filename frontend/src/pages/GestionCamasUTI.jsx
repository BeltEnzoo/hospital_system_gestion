import React, { useState, useEffect } from 'react';
import SidebarMedicoUTI from '../components/SidebarMedicoUTI';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Card, StatCard, Button, LoadingSpinner } from '../components/ui';
import uti from '../styles/utiPages.module.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const GestionCamasUTI = () => {
  const [camas, setCamas] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedCama, setSelectedCama] = useState(null);
  const [actionType, setActionType] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargarCamas = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');

        const response = await fetch(`${API}/ingreso-uti/estado-camas`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (result.success) {
          const camasTransformadas = result.data.map((cama) => ({
            id: cama.cama_id,
            numero: cama.numero_cama,
            estado: cama.estado_cama,
            paciente: cama.paciente_nombre
              ? {
                  id: cama.ingreso_id,
                  nombre: cama.paciente_nombre,
                  dni: cama.paciente_dni,
                  diagnostico: cama.diagnostico_principal,
                  ingreso: cama.fecha_ingreso,
                  medico: cama.medico_nombre,
                  prioridad: cama.prioridad,
                  signosVitales: cama.presion_sistolica
                    ? {
                        presionArterial: `${cama.presion_sistolica}/${cama.presion_diastolica}`,
                        frecuenciaCardiaca: cama.frecuencia_cardiaca,
                        temperatura: cama.temperatura,
                        frecuenciaRespiratoria: cama.frecuencia_respiratoria,
                        saturacionOxigeno: cama.saturacion_oxigeno,
                        peso: cama.peso,
                        talla: cama.talla,
                        presionArterialMedia: cama.presion_arterial_media,
                      }
                    : null,
                }
              : null,
            equipamiento: cama.equipamiento || {
              ventilador: false,
              monitor: false,
              bomba_inf: false,
              oxigeno_airvo2: false,
            },
            ultimaActualizacion: new Date().toLocaleString(),
            alertas: [],
          }));

          setCamas(camasTransformadas);
        } else {
          console.error('Error al cargar camas:', result.message);
          setCamas([]);
        }
      } catch (error) {
        console.error('Error al cargar camas:', error);
        setCamas([]);
      } finally {
        setLoading(false);
      }
    };

    cargarCamas();
  }, []);

  const getCamaCardClass = (estado) => {
    const base = uti.camaCard;
    if (estado === 'ocupada') return `${base} ${uti.camaOcupada}`;
    if (estado === 'disponible') return `${base} ${uti.camaDisponible}`;
    return base;
  };

  const getEstadoIcon = (estado) => {
    if (estado === 'ocupada') return '🛏️';
    if (estado === 'disponible') return '✅';
    if (estado === 'reservada') return '⏳';
    return '⚪';
  };

  const getEstadoTexto = (estado) => {
    if (estado === 'ocupada') return 'Ocupada';
    if (estado === 'disponible') return 'Disponible';
    if (estado === 'reservada') return 'Reservada';
    return 'Desconocido';
  };

  const handleCamaClick = (cama, action) => {
    setSelectedCama(cama);
    setActionType(action);
    setShowModal(true);
  };

  const handleCerrarModal = () => {
    setShowModal(false);
    setSelectedCama(null);
    setActionType('');
  };

  const handleEquipamientoClick = async (camaId, equipo) => {
    try {
      setCamas((prevCamas) =>
        prevCamas.map((cama) =>
          cama.id === camaId
            ? {
                ...cama,
                equipamiento: {
                  ...cama.equipamiento,
                  [equipo]: !cama.equipamiento[equipo],
                },
              }
            : cama
        )
      );

      const token = localStorage.getItem('token');
      const camaActual = camas.find((c) => c.id === camaId);
      const response = await fetch(`${API}/ingreso-uti/actualizar-equipamiento`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          camaId,
          equipamiento: {
            ...camaActual?.equipamiento,
            [equipo]: !camaActual?.equipamiento[equipo],
          },
        }),
      });

      const result = await response.json();

      if (!result.success) {
        setCamas((prevCamas) =>
          prevCamas.map((cama) =>
            cama.id === camaId
              ? {
                  ...cama,
                  equipamiento: {
                    ...cama.equipamiento,
                    [equipo]: !cama.equipamiento[equipo],
                  },
                }
              : cama
          )
        );
        alert('Error al actualizar el equipamiento: ' + result.message);
      }
    } catch (error) {
      console.error('Error al actualizar equipamiento:', error);
      setCamas((prevCamas) =>
        prevCamas.map((cama) =>
          cama.id === camaId
            ? {
                ...cama,
                equipamiento: {
                  ...cama.equipamiento,
                  [equipo]: !cama.equipamiento[equipo],
                },
              }
            : cama
        )
      );
      alert('Error al actualizar el equipamiento: ' + error.message);
    }
  };

  const handleLiberarCama = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/ingreso-uti/liberar-cama`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          camaId: selectedCama.id,
          motivo: 'Alta médica',
        }),
      });

      const result = await response.json();

      if (result.success) {
        setCamas((prevCamas) =>
          prevCamas.map((cama) =>
            cama.id === selectedCama.id ? { ...cama, estado: 'disponible', paciente: null } : cama
          )
        );
      } else {
        alert('Error al liberar la cama: ' + result.message);
      }
    } catch (error) {
      alert('Error al liberar la cama: ' + error.message);
    }

    handleCerrarModal();
  };

  const estadisticas = {
    total: camas.length,
    ocupadas: camas.filter((c) => c.estado === 'ocupada').length,
    disponibles: camas.filter((c) => c.estado === 'disponible').length,
  };

  return (
    <AppShell sidebar={<SidebarMedicoUTI />}>
      <div className={layout.container}>
        <PageHeader
          title="Gestión de camas UTI"
          subtitle="Control de ocupación y estado de las 4 camas de Terapia Intensiva"
          meta="Sistema activo"
        />

        {loading ? (
          <LoadingSpinner message="Cargando estado de camas UTI..." />
        ) : (
          <>
            <div className={layout.statsGrid}>
              <StatCard icon="🛏️" value={estadisticas.total} label="Total camas" />
              <StatCard icon="🔴" value={estadisticas.ocupadas} label="Ocupadas" />
              <StatCard icon="🟢" value={estadisticas.disponibles} label="Disponibles" />
            </div>

            <Card title="Estado de las camas">
              <div className={uti.camasGrid}>
                {camas.map((cama) => (
                  <div key={cama.id} className={getCamaCardClass(cama.estado)}>
                    <h3>Cama #{cama.numero}</h3>
                    <span className={uti.badge}>
                      {getEstadoIcon(cama.estado)} {getEstadoTexto(cama.estado)}
                    </span>
                    <p className={uti.pacienteSub}>
                      Última actualización: {cama.ultimaActualizacion}
                    </p>

                    {cama.paciente ? (
                      <div>
                        <h4>{cama.paciente.nombre}</h4>
                        <p>
                          <strong>DNI:</strong> {cama.paciente.dni}
                        </p>
                        <p>
                          <strong>Diagnóstico:</strong> {cama.paciente.diagnostico}
                        </p>
                        <p>
                          <strong>Médico:</strong> {cama.paciente.medico}
                        </p>
                        <p>
                          <strong>Ingreso:</strong> {cama.paciente.ingreso}
                        </p>
                      </div>
                    ) : (
                      <p>{cama.estado === 'disponible' ? 'Cama disponible' : 'Sin paciente'}</p>
                    )}

                    <div className={uti.detallesGrid}>
                      {[
                        { key: 'ventilador', icon: '💨', label: 'Ventilador' },
                        { key: 'monitor', icon: '📊', label: 'Monitor' },
                        { key: 'bomba_inf', icon: '💉', label: 'Bomba Inf' },
                        { key: 'oxigeno_airvo2', icon: '🫁', label: 'Oxígeno (Airvo2)' },
                      ].map((eq) => (
                        <button
                          key={eq.key}
                          type="button"
                          className={uti.badge}
                          onClick={() => handleEquipamientoClick(cama.id, eq.key)}
                          style={{
                            opacity: cama.equipamiento[eq.key] ? 1 : 0.5,
                            cursor: 'pointer',
                          }}
                        >
                          {eq.icon} {eq.label}
                        </button>
                      ))}
                    </div>

                    {cama.estado === 'ocupada' && (
                      <div className={uti.cardFooter}>
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={() => handleCamaClick(cama, 'liberar')}
                        >
                          Liberar cama
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={() => handleCamaClick(cama, 'ver')}
                        >
                          Ver detalle
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          </>
        )}
      </div>

      {showModal && selectedCama && (
        <div className={uti.modalOverlay} onClick={handleCerrarModal}>
          <div className={uti.modalPanel} onClick={(e) => e.stopPropagation()}>
            <div className={uti.modalHeader}>
              <h2>Acción en cama #{selectedCama.numero}</h2>
              <button type="button" className={layout.closeButton} onClick={handleCerrarModal}>
                ×
              </button>
            </div>
            <div className={uti.modalBody}>
              {actionType === 'liberar' && (
                <>
                  <h3>Liberar cama #{selectedCama.numero}</h3>
                  <p>
                    Paciente: <strong>{selectedCama.paciente?.nombre}</strong>
                  </p>
                  <p>¿Está seguro de que desea liberar esta cama?</p>
                  <div className={layout.formGroup}>
                    <label>Motivo de liberación</label>
                    <select className={layout.filterSelect}>
                      <option>Alta médica</option>
                      <option>Traslado a otra unidad</option>
                      <option>Fallecimiento</option>
                      <option>Otro</option>
                    </select>
                  </div>
                </>
              )}

              {actionType === 'ver' && selectedCama.paciente && (
                <>
                  <h3>Detalles del paciente - Cama #{selectedCama.numero}</h3>
                  <div className={uti.detallesGrid}>
                    <div>
                      <h4>Información personal</h4>
                      <p>
                        <strong>Nombre:</strong> {selectedCama.paciente.nombre}
                      </p>
                      <p>
                        <strong>DNI:</strong> {selectedCama.paciente.dni}
                      </p>
                      <p>
                        <strong>Edad:</strong> {selectedCama.paciente.edad || 'No especificada'}
                      </p>
                    </div>
                    <div>
                      <h4>Información médica</h4>
                      <p>
                        <strong>Diagnóstico:</strong> {selectedCama.paciente.diagnostico}
                      </p>
                      <p>
                        <strong>Médico:</strong> {selectedCama.paciente.medico}
                      </p>
                      <p>
                        <strong>Ingreso:</strong>{' '}
                        {new Date(selectedCama.paciente.ingreso).toLocaleString()}
                      </p>
                      <p>
                        <strong>Prioridad:</strong> {selectedCama.paciente.prioridad || 'Media'}
                      </p>
                    </div>
                  </div>
                  <h4>Signos vitales</h4>
                  <div className={uti.detallesGrid}>
                    <div className={uti.detalleItem}>
                      <span className={uti.detalleLabel}>Presión arterial</span>
                      <span className={uti.detalleValue}>
                        {selectedCama.paciente.signosVitales?.presionArterial || 'No registrada'}
                      </span>
                    </div>
                    <div className={uti.detalleItem}>
                      <span className={uti.detalleLabel}>Frecuencia cardíaca</span>
                      <span className={uti.detalleValue}>
                        {selectedCama.paciente.signosVitales?.frecuenciaCardiaca || 'No registrada'}
                      </span>
                    </div>
                    <div className={uti.detalleItem}>
                      <span className={uti.detalleLabel}>Temperatura</span>
                      <span className={uti.detalleValue}>
                        {selectedCama.paciente.signosVitales?.temperatura || 'No registrada'}
                      </span>
                    </div>
                    <div className={uti.detalleItem}>
                      <span className={uti.detalleLabel}>Frecuencia respiratoria</span>
                      <span className={uti.detalleValue}>
                        {selectedCama.paciente.signosVitales?.frecuenciaRespiratoria ||
                          'No registrada'}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>
            <div className={uti.modalFooter}>
              <Button type="button" variant="secondary" onClick={handleCerrarModal}>
                Cancelar
              </Button>
              {actionType === 'liberar' && (
                <Button type="button" onClick={handleLiberarCama}>
                  Liberar cama
                </Button>
              )}
              {actionType === 'ver' && (
                <Button type="button" onClick={handleCerrarModal}>
                  Cerrar
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};

export default GestionCamasUTI;
