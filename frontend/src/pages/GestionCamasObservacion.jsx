import React, { useState, useEffect } from 'react';
import SidebarGuardia from '../components/SidebarGuardia';
import AppShell, { appLayout as styles } from '../components/layout/AppShell';
import { PageHeader, Card, Button, LoadingSpinner, EmptyState } from '../components/ui';
import gStyles from '../styles/guardiaPages.module.css';

const GestionCamasObservacion = () => {
  const [camas, setCamas] = useState([]);
  const [pacientesObservacion, setPacientesObservacion] = useState([]);
  const [pacientesParaAsignar, setPacientesParaAsignar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAsignarModal, setShowAsignarModal] = useState(false);
  const [showFinalizarModal, setShowFinalizarModal] = useState(false);
  const [selectedCama, setSelectedCama] = useState(null);
  const [selectedAsignacion, setSelectedAsignacion] = useState(null);
  const [selectedPaciente, setSelectedPaciente] = useState(null);
  const [formData, setFormData] = useState({
    ingreso_guardia_id: '',
    observaciones: '',
    tipo_finalizacion: '',
  });

  const API = `${import.meta.env.VITE_API_URL}`;

  useEffect(() => {
    fetchCamas();
    fetchPacientesObservacion();
    fetchPacientesParaAsignar();
  }, []);

  const fetchCamas = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/camas-observacion`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.success) {
        setCamas(data.camas);
      }
    } catch (error) {
      console.error('Error al obtener camas:', error);
    }
  };

  const fetchPacientesObservacion = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/camas-observacion/pacientes`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.success) {
        setPacientesObservacion(data.pacientes);
      }
    } catch (error) {
      console.error('Error al obtener pacientes en observación:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPacientesParaAsignar = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/camas-observacion/pacientes-para-asignar`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.success) {
        setPacientesParaAsignar(data.pacientes);
      }
    } catch (error) {
      console.error('Error al obtener pacientes para asignar:', error);
    }
  };

  const handleAsignarCama = (cama) => {
    setSelectedCama(cama);
    setShowAsignarModal(true);
    setSelectedPaciente(null);
  };

  const handleFinalizarObservacion = (asignacion) => {
    setSelectedAsignacion(asignacion);
    setShowFinalizarModal(true);
  };

  const submitAsignarCama = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/camas-observacion/asignar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ingreso_guardia_id: formData.ingreso_guardia_id,
          cama_observacion_id: selectedCama.id,
          observaciones: formData.observaciones,
        }),
      });

      const data = await response.json();
      if (data.success) {
        alert('Paciente asignado a cama de observación');
        setShowAsignarModal(false);
        setFormData({ ingreso_guardia_id: '', observaciones: '', tipo_finalizacion: '' });
        fetchCamas();
        fetchPacientesObservacion();
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error('Error al asignar cama:', error);
      alert('Error al asignar cama');
    }
  };

  const submitFinalizarObservacion = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/camas-observacion/finalizar`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          asignacion_id: selectedAsignacion.asignacion_id,
          tipo_finalizacion: formData.tipo_finalizacion,
          observaciones: formData.observaciones,
        }),
      });

      const data = await response.json();
      if (data.success) {
        alert(`Observación finalizada: ${formData.tipo_finalizacion}`);
        setShowFinalizarModal(false);
        setFormData({ ingreso_guardia_id: '', observaciones: '', tipo_finalizacion: '' });
        fetchCamas();
        fetchPacientesObservacion();
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error('Error al finalizar observación:', error);
      alert('Error al finalizar observación');
    }
  };

  const getCamaStatus = (cama) => {
    if (cama.ingreso_guardia_id) {
      return {
        status: 'ocupada',
        paciente: `${cama.nombre} ${cama.apellido}`,
        dni: cama.dni,
        fecha: new Date(cama.fecha_asignacion).toLocaleDateString(),
      };
    }
    return { status: 'libre', paciente: null };
  };

  if (loading) {
    return (
      <AppShell sidebar={<SidebarGuardia />}>
        <div className={styles.container}>
          <LoadingSpinner message="Cargando camas de observación..." />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell sidebar={<SidebarGuardia />}>
      <div className={styles.container}>
        <PageHeader
          title="Gestión de camas de observación"
          subtitle="Asignación y seguimiento de pacientes en observación"
        />

        <div className={gStyles.camasGrid}>
          {camas.map((cama) => {
            const status = getCamaStatus(cama);
            return (
              <div key={cama.id} className={`${gStyles.camaCard} ${gStyles[status.status]}`}>
                <h3>{cama.nombre_cama}</h3>
                {status.status === 'libre' ? (
                  <div className={gStyles.camaLibre}>
                    <p>Disponible</p>
                    <Button onClick={() => handleAsignarCama(cama)}>Asignar paciente</Button>
                  </div>
                ) : (
                  <div className={gStyles.camaOcupada}>
                    <p><strong>Paciente:</strong> {status.paciente}</p>
                    <p><strong>DNI:</strong> {status.dni}</p>
                    <p><strong>Asignado:</strong> {status.fecha}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <Card title="Pacientes en observación" description="Pacientes actualmente asignados a camas">
          {pacientesObservacion.length === 0 ? (
            <EmptyState
              icon="👥"
              title="Sin pacientes en observación"
              message="No hay pacientes asignados a camas en este momento"
            />
          ) : (
            <div className={gStyles.pacientesList}>
              {pacientesObservacion.map((paciente) => (
                <div key={paciente.asignacion_id} className={gStyles.pacienteCard}>
                  <div>
                    <h4>{paciente.nombre} {paciente.apellido}</h4>
                    <p><strong>DNI:</strong> {paciente.dni}</p>
                    <p><strong>Cama:</strong> {paciente.nombre_cama}</p>
                    <p><strong>Asignado:</strong> {new Date(paciente.fecha_asignacion).toLocaleDateString()}</p>
                    {paciente.observaciones && (
                      <p><strong>Observaciones:</strong> {paciente.observaciones}</p>
                    )}
                  </div>
                  <Button variant="secondary" onClick={() => handleFinalizarObservacion(paciente)}>
                    Finalizar observación
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {showAsignarModal && (
        <div className={gStyles.modalOverlay}>
          <div className={gStyles.modalPanel}>
            <h3>Asignar paciente a {selectedCama?.nombre_cama}</h3>

            {pacientesParaAsignar.length === 0 ? (
              <div className={gStyles.noResults}>
                <p>No hay pacientes listos para observación</p>
                <Button type="button" variant="secondary" onClick={() => setShowAsignarModal(false)}>
                  Cerrar
                </Button>
              </div>
            ) : (
              <form onSubmit={submitAsignarCama}>
                <div className={styles.formGroup}>
                  <label>Seleccionar paciente</label>
                  <div className={gStyles.pacientesList}>
                    {pacientesParaAsignar.map((paciente) => (
                      <div
                        key={paciente.ingreso_guardia_id}
                        className={`${gStyles.pacienteItem} ${selectedPaciente === paciente.ingreso_guardia_id ? gStyles.pacienteItemSelected : ''}`}
                        onClick={() => {
                          setSelectedPaciente(paciente.ingreso_guardia_id);
                          setFormData({ ...formData, ingreso_guardia_id: paciente.ingreso_guardia_id });
                        }}
                      >
                        <div className={gStyles.pacienteItemInfo}>
                          <strong>{paciente.nombre} {paciente.apellido}</strong>
                          <span>DNI: {paciente.dni}</span>
                          <span>Motivo: {paciente.motivo_consulta}</span>
                          <span>Urgencia: {paciente.nivel_urgencia}</span>
                        </div>
                        {selectedPaciente === paciente.ingreso_guardia_id && (
                          <div className={gStyles.checkIcon}>✓</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                <div className={styles.formGroup}>
                  <label>Observaciones</label>
                  <textarea
                    className={styles.formTextarea}
                    value={formData.observaciones}
                    onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
                    rows={3}
                    placeholder="Observaciones adicionales..."
                  />
                </div>
                <div className={gStyles.modalActions}>
                  <Button type="submit" disabled={!selectedPaciente}>Asignar</Button>
                  <Button type="button" variant="secondary" onClick={() => setShowAsignarModal(false)}>
                    Cancelar
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {showFinalizarModal && (
        <div className={gStyles.modalOverlay}>
          <div className={gStyles.modalPanel}>
            <h3>Finalizar observación</h3>
            <p><strong>Paciente:</strong> {selectedAsignacion?.nombre} {selectedAsignacion?.apellido}</p>
            <p><strong>Cama:</strong> {selectedAsignacion?.nombre_cama}</p>
            <form onSubmit={submitFinalizarObservacion}>
              <div className={styles.formGroup}>
                <label>Tipo de finalización</label>
                <select
                  className={styles.filterSelect}
                  value={formData.tipo_finalizacion}
                  onChange={(e) => setFormData({ ...formData, tipo_finalizacion: e.target.value })}
                  required
                >
                  <option value="">Seleccionar...</option>
                  <option value="alta">Alta</option>
                  <option value="internado">Internado</option>
                </select>
              </div>
              <div className={styles.formGroup}>
                <label>Observaciones</label>
                <textarea
                  className={styles.formTextarea}
                  value={formData.observaciones}
                  onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
                  rows={3}
                />
              </div>
              <div className={gStyles.modalActions}>
                <Button type="submit">Finalizar</Button>
                <Button type="button" variant="secondary" onClick={() => setShowFinalizarModal(false)}>
                  Cancelar
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
};

export default GestionCamasObservacion;
