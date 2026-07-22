import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import SidebarMedico from '../components/SidebarMedico';
import SidebarMedicoGuardia from '../components/SidebarMedicoGuardia';
import AppShell, { appLayout as styles } from '../components/layout/AppShell';
import { PageHeader, Card, Button, LoadingSpinner, EmptyState } from '../components/ui';
import { useContextoTrabajo } from '../hooks/useContextoTrabajo';
import { ESTUDIOS_IMAGEN, getEstudioLabel } from '../constants/imagenesEstudios';
import iStyles from '../styles/imagenesPages.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const SolicitarEstudioImagen = () => {
  const { pathname } = useLocation();
  const { getCapsId } = useContextoTrabajo();

  const esGuardia = pathname.startsWith('/medico-guardia');
  const sidebar = esGuardia ? <SidebarMedicoGuardia /> : <SidebarMedico />;

  const [busqueda, setBusqueda] = useState('');
  const [pacientes, setPacientes] = useState([]);
  const [pacienteSeleccionado, setPacienteSeleccionado] = useState(null);
  const [tipoEstudio, setTipoEstudio] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [creando, setCreando] = useState(false);
  const [misOrdenes, setMisOrdenes] = useState([]);
  const [loadingOrdenes, setLoadingOrdenes] = useState(true);

  useEffect(() => {
    cargarMisOrdenes();
  }, []);

  const cargarMisOrdenes = async () => {
    setLoadingOrdenes(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/ordenes-imagenes/medico/mis-ordenes`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        setMisOrdenes(await response.json());
      }
    } catch {
      setMisOrdenes([]);
    } finally {
      setLoadingOrdenes(false);
    }
  };

  const buscarPacientes = async (termino) => {
    if (termino.length < 3) {
      setPacientes([]);
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/usuarios?search=${encodeURIComponent(termino)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        setPacientes(await response.json());
      }
    } catch {
      setPacientes([]);
    }
  };

  const enviarSolicitud = async (e) => {
    e.preventDefault();
    if (!pacienteSeleccionado || !tipoEstudio) {
      alert('Seleccione paciente y tipo de estudio');
      return;
    }
    setCreando(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/ordenes-imagenes/medico`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          paciente_id: pacienteSeleccionado.id,
          tipo_estudio: tipoEstudio,
          observaciones_clinicas: observaciones,
          caps_id: getCapsId(),
        }),
      });

      if (response.ok) {
        alert(
          'Solicitud enviada al servicio de Diagnóstico por imágenes. Aparecerá en la modalidad correspondiente.'
        );
        setTipoEstudio('');
        setObservaciones('');
        setPacienteSeleccionado(null);
        setBusqueda('');
        cargarMisOrdenes();
      } else {
        const err = await response.json();
        alert(err.message || 'Error al enviar la solicitud');
      }
    } catch {
      alert('Error de conexión');
    } finally {
      setCreando(false);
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

  return (
    <AppShell sidebar={sidebar}>
      <div className={styles.container}>
        <PageHeader
          title="Solicitar estudio de imágenes"
          subtitle="La solicitud se envía a Diagnóstico por imágenes y se clasifica automáticamente según el tipo de estudio elegido"
        />

        <Card
          title="Nueva solicitud"
          description="Elija el tipo de estudio (radiografía, tomografía, etc.). Recepción de imágenes lo verá en la sección correspondiente."
        >
          <form onSubmit={enviarSolicitud} className={iStyles.turnosForm}>
            <div className={iStyles.turnosFormGrid}>
              <div className={styles.formGroup}>
                <label htmlFor="buscar-paciente-sol">Paciente</label>
                <div className={iStyles.searchWrap}>
                  <input
                    id="buscar-paciente-sol"
                    type="text"
                    className={styles.formInput}
                    placeholder="Nombre o DNI (mín. 3 caracteres)"
                    value={busqueda}
                    onChange={(e) => {
                      setBusqueda(e.target.value);
                      buscarPacientes(e.target.value);
                    }}
                  />
                  {pacientes.length > 0 && !pacienteSeleccionado && (
                    <div className={iStyles.searchResults}>
                      {pacientes.map((p) => (
                        <div
                          key={p.id}
                          className={iStyles.searchResultItem}
                          onClick={() => {
                            setPacienteSeleccionado(p);
                            setBusqueda(p.nombre_completo);
                            setPacientes([]);
                          }}
                        >
                          <strong>{p.nombre_completo}</strong>
                          {p.dni && <span> — DNI {p.dni}</span>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="tipo-estudio-sol">Tipo de estudio</label>
                <select
                  id="tipo-estudio-sol"
                  className={styles.filterSelect}
                  value={tipoEstudio}
                  onChange={(e) => setTipoEstudio(e.target.value)}
                  required
                >
                  <option value="">Seleccionar modalidad...</option>
                  {ESTUDIOS_IMAGEN.map((e) => (
                    <option key={e.tipo} value={e.tipo}>
                      {e.icon} {e.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {pacienteSeleccionado && (
              <div className={iStyles.pacienteSeleccionado}>
                Paciente: <strong>{pacienteSeleccionado.nombre_completo}</strong>
                {pacienteSeleccionado.dni && ` (DNI ${pacienteSeleccionado.dni})`}
              </div>
            )}

            <div className={styles.formGroup}>
              <label htmlFor="obs-sol">Observaciones clínicas</label>
              <textarea
                id="obs-sol"
                className={styles.formTextarea}
                rows={4}
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                placeholder="Motivo del estudio, antecedentes, urgencia..."
              />
            </div>

            <div className={iStyles.turnosFormActions}>
              <Button type="submit" disabled={creando || !pacienteSeleccionado || !tipoEstudio}>
                {creando ? 'Enviando...' : 'Enviar solicitud a imágenes'}
              </Button>
            </div>
          </form>
        </Card>

        <Card title="Mis solicitudes recientes" description="Órdenes que usted generó (el equipo de imágenes las gestiona por modalidad)">
          {loadingOrdenes ? (
            <LoadingSpinner message="Cargando solicitudes..." />
          ) : misOrdenes.length === 0 ? (
            <EmptyState
              icon="🩻"
              title="Sin solicitudes"
              message="Las solicitudes que envíe aparecerán aquí con su estado"
            />
          ) : (
            <div className={styles.tableContainer}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Paciente</th>
                    <th>Estudio</th>
                    <th>Estado</th>
                    <th>Observaciones</th>
                  </tr>
                </thead>
                <tbody>
                  {misOrdenes.map((o) => (
                    <tr key={o.id}>
                      <td>{formatFecha(o.created_at)}</td>
                      <td>
                        <strong>{o.paciente_nombre}</strong>
                        {o.paciente_dni && (
                          <div className={styles.subtitle}>DNI {o.paciente_dni}</div>
                        )}
                      </td>
                      <td>{getEstudioLabel(o.tipo_estudio)}</td>
                      <td>{o.estado?.replace(/_/g, ' ')}</td>
                      <td>{o.observaciones_clinicas || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <p className={styles.subtitle} style={{ marginTop: 'var(--space-4)' }}>
          También puede solicitar estudios desde la pestaña <strong>Imágenes médicas</strong> en la
          historia clínica de un paciente.
        </p>
      </div>
    </AppShell>
  );
};

export default SolicitarEstudioImagen;
