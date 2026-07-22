import React, { useState, useEffect } from 'react';
import SidebarImagenes from '../components/SidebarImagenes';
import { notifyImagenesOrdenesUpdated } from '../utils/imagenesEvents';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Card, Button, LoadingSpinner, EmptyState } from '../components/ui';
import { ESTUDIOS_IMAGEN } from '../constants/imagenesEstudios';
import iStyles from '../styles/imagenesPages.module.css';
import { getEstudioIcon } from '../constants/imagenesEstudios';

const GestionTurnosImagenes = () => {
  const [turnos, setTurnos] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [pacienteSeleccionado, setPacienteSeleccionado] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [uploadingFile, setUploadingFile] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const [formulario, setFormulario] = useState({
    paciente_id: '',
    fecha_turno: '',
    hora_turno: '',
    tipo_estudio: '',
    medico_solicitante: '',
    orden_escaneada: '',
    observaciones: ''
  });

  const [filtros, setFiltros] = useState({
    fecha: '',
    estado: '',
    tipo_estudio: ''
  });

  useEffect(() => {
    cargarTurnos();
  }, [filtros]);

  const cargarTurnos = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      let url = `${import.meta.env.VITE_API_URL}/imagenes/turnos?`;
      const params = new URLSearchParams();
      
      if (filtros.fecha) params.append('fecha', filtros.fecha);
      if (filtros.estado) params.append('estado', filtros.estado);
      if (filtros.tipo_estudio) params.append('tipo_estudio', filtros.tipo_estudio);
      
      const response = await fetch(url + params.toString(), {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setTurnos(data);
      } else {
        setError('Error al cargar turnos');
      }
    } catch (error) {
      console.error('Error:', error);
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const buscarPacientes = async (termino) => {
    if (termino.length < 3) {
      setPacientes([]);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/usuarios?search=${termino}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setPacientes(data);
      }
    } catch (error) {
      console.error('Error al buscar pacientes:', error);
    }
  };

  const handleBusquedaChange = (e) => {
    const valor = e.target.value;
    setBusqueda(valor);
    buscarPacientes(valor);
  };

  const seleccionarPaciente = (paciente) => {
    setPacienteSeleccionado(paciente);
    setFormulario({ ...formulario, paciente_id: paciente.id });
    setBusqueda(paciente.nombre_completo);
    setPacientes([]);
  };

  const subirArchivo = async (file) => {
    try {
      setUploadingFile(true);
      const formData = new FormData();
      formData.append('orden', file);

      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/imagenes/subir-orden`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (response.ok) {
        const data = await response.json();
        setFormulario({ ...formulario, orden_escaneada: data.fileName });
        setSelectedFile(file);
        return data.fileName;
      } else {
        throw new Error('Error al subir archivo');
      }
    } catch (error) {
      console.error('Error al subir archivo:', error);
      alert('Error al subir el archivo');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      subirArchivo(file);
    }
  };

  const crearTurno = async (e) => {
    e.preventDefault();
    
    if (!formulario.paciente_id || !formulario.fecha_turno || !formulario.hora_turno || !formulario.tipo_estudio) {
      alert('Por favor complete todos los campos requeridos');
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      const response = await fetch(`${import.meta.env.VITE_API_URL}/imagenes/turnos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formulario)
      });

      if (response.ok) {
        const data = await response.json();
        alert('Turno creado exitosamente');
        
        // Limpiar formulario
        setFormulario({
          paciente_id: '',
          fecha_turno: '',
          hora_turno: '',
          tipo_estudio: '',
          medico_solicitante: '',
          orden_escaneada: '',
          observaciones: ''
        });
        setPacienteSeleccionado(null);
        setBusqueda('');
        setSelectedFile(null);
        
        cargarTurnos();
        notifyImagenesOrdenesUpdated();
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Error al crear turno');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-AR');
  };

  const formatearHora = (hora) => {
    return hora.substring(0, 5);
  };

  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'pendiente': return '#ffc107';
      case 'confirmado': return '#17a2b8';
      case 'completado': return '#28a745';
      case 'cancelado': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const cambiarEstado = async (turnoId, nuevoEstado) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/imagenes/turnos/${turnoId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ estado: nuevoEstado })
      });

      if (response.ok) {
        alert(`Turno marcado como ${nuevoEstado}`);
        cargarTurnos();
        notifyImagenesOrdenesUpdated();
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Error al actualizar el turno');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error de conexión');
    }
  };

  const cancelarTurno = async (turnoId) => {
    if (!confirm('¿Está seguro de que desea cancelar este turno?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/imagenes/turnos/${turnoId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        alert('Turno cancelado exitosamente');
        cargarTurnos();
        notifyImagenesOrdenesUpdated();
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Error al cancelar el turno');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error de conexión');
    }
  };

  return (
    <AppShell sidebar={<SidebarImagenes />}>
      <div className={layout.container}>
        <PageHeader
          title="Gestión de turnos"
          subtitle="Diagnóstico por imagen — agenda y carga de órdenes en recepción"
          meta={new Date().toLocaleDateString('es-AR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        />

        {error && <p className={layout.errorMessage}>{error}</p>}

        <Card title="Crear nuevo turno" description="Registrar turno con orden escaneada desde recepción">
          <form onSubmit={crearTurno} className={iStyles.turnosForm}>
            <div className={iStyles.turnosFormGrid}>
              <div className={layout.formGroup}>
                <label htmlFor="buscar-paciente-turno">Buscar paciente</label>
                <div className={iStyles.searchWrap}>
                  <input
                    id="buscar-paciente-turno"
                    type="text"
                    value={busqueda}
                    onChange={handleBusquedaChange}
                    placeholder="Nombre o DNI (mín. 3 caracteres)"
                    className={layout.formInput}
                  />
                  {pacientes.length > 0 && !pacienteSeleccionado && (
                    <div className={iStyles.searchResults}>
                      {pacientes.map((paciente) => (
                        <div
                          key={paciente.id}
                          className={iStyles.searchResultItem}
                          onClick={() => seleccionarPaciente(paciente)}
                        >
                          <strong>{paciente.nombre_completo}</strong>
                          {paciente.dni && <span> — DNI {paciente.dni}</span>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className={layout.formGroup}>
                <label htmlFor="tipo-estudio-turno">Tipo de estudio</label>
                <select
                  id="tipo-estudio-turno"
                  value={formulario.tipo_estudio}
                  onChange={(e) => setFormulario({ ...formulario, tipo_estudio: e.target.value })}
                  className={layout.filterSelect}
                  required
                >
                  <option value="">Seleccionar...</option>
                  {ESTUDIOS_IMAGEN.map((e) => (
                    <option key={e.tipo} value={e.tipo}>
                      {e.label}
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

            <div className={iStyles.turnosFormGrid}>
              <div className={layout.formGroup}>
                <label htmlFor="fecha-turno">Fecha del turno</label>
                <input
                  id="fecha-turno"
                  type="date"
                  value={formulario.fecha_turno}
                  onChange={(e) => setFormulario({ ...formulario, fecha_turno: e.target.value })}
                  className={layout.formInput}
                  required
                />
              </div>
              <div className={layout.formGroup}>
                <label htmlFor="hora-turno">Hora del turno</label>
                <input
                  id="hora-turno"
                  type="time"
                  value={formulario.hora_turno}
                  onChange={(e) => setFormulario({ ...formulario, hora_turno: e.target.value })}
                  className={layout.formInput}
                  required
                />
              </div>
            </div>

            <div className={layout.formGroup}>
              <label htmlFor="obs-turno">Observaciones</label>
              <textarea
                id="obs-turno"
                value={formulario.observaciones}
                onChange={(e) => setFormulario({ ...formulario, observaciones: e.target.value })}
                rows={3}
                className={layout.formTextarea}
                placeholder="Observaciones adicionales sobre el turno..."
              />
            </div>

            <div className={iStyles.turnosFormGrid}>
              <div className={layout.formGroup}>
                <label htmlFor="medico-solicitante">Médico solicitante</label>
                <input
                  id="medico-solicitante"
                  type="text"
                  value={formulario.medico_solicitante}
                  onChange={(e) => setFormulario({ ...formulario, medico_solicitante: e.target.value })}
                  placeholder="Nombre del médico"
                  className={layout.formInput}
                />
              </div>
              <div className={layout.formGroup}>
                <label htmlFor="orden-escaneada">Orden escaneada</label>
                <input
                  id="orden-escaneada"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  disabled={uploadingFile}
                  className={iStyles.fileInput}
                />
                {uploadingFile && (
                  <LoadingSpinner message="Subiendo archivo..." />
                )}
                {formulario.orden_escaneada && (
                  <p className={iStyles.fileOk}>Archivo cargado correctamente</p>
                )}
              </div>
            </div>

            <div className={iStyles.turnosFormActions}>
              <Button type="submit" disabled={loading || !formulario.paciente_id}>
                {loading ? 'Creando...' : 'Crear turno'}
              </Button>
            </div>
          </form>
        </Card>

        <Card title="Turnos programados" description="Filtrar y gestionar la agenda de estudios">
            <div className={`${layout.filtrosGrid} ${iStyles.filtrosBlock}`}>
              <div className={layout.formGroup}>
                <label>Fecha</label>
                <input
                  type="date"
                  value={filtros.fecha}
                  onChange={(e) => setFiltros({...filtros, fecha: e.target.value})}
                  className={layout.filterInput}
                />
              </div>
              <div className={layout.formGroup}>
                <label>Estado</label>
                <select
                  value={filtros.estado}
                  onChange={(e) => setFiltros({...filtros, estado: e.target.value})}
                  className={layout.filterSelect}
                >
                  <option value="">Todos</option>
                  <option value="pendiente">Pendiente</option>
                  <option value="confirmado">Confirmado</option>
                  <option value="completado">Completado</option>
                  <option value="cancelado">Cancelado</option>
                </select>
              </div>
              <div className={layout.formGroup}>
                <label>Tipo de estudio</label>
                <select
                  value={filtros.tipo_estudio}
                  onChange={(e) => setFiltros({...filtros, tipo_estudio: e.target.value})}
                  className={layout.filterSelect}
                >
                  <option value="">Todos</option>
                  {ESTUDIOS_IMAGEN.map((e) => (
                    <option key={e.tipo} value={e.tipo}>{e.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {loading ? (
              <LoadingSpinner message="Cargando turnos..." />
            ) : (
              <div className={layout.tableContainer}>
                <table className={layout.table}>
                  <thead>
                    <tr>
                      <th>Paciente</th>
                      <th>DNI</th>
                      <th>Teléfono</th>
                      <th>Fecha</th>
                      <th>Hora</th>
                      <th>Estudio</th>
                      <th>Médico</th>
                      <th>Orden</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {turnos.map(turno => (
                      <tr key={turno.id}>
                        <td>{turno.paciente_nombre}</td>
                        <td>{turno.paciente_dni}</td>
                        <td>
                          {turno.paciente_telefono ? (
                            <span style={{ color: '#28a745', fontWeight: 'bold' }}>📱 {turno.paciente_telefono}</span>
                          ) : (
                            <span style={{ color: '#dc3545', fontStyle: 'italic' }}>Sin teléfono</span>
                          )}
                        </td>
                        <td>{formatearFecha(turno.fecha_turno)}</td>
                        <td>{formatearHora(turno.hora_turno)}</td>
                        <td>
                          {getEstudioIcon(turno.tipo_estudio)}{' '}
                          {turno.tipo_estudio?.charAt(0).toUpperCase() + turno.tipo_estudio?.slice(1)}
                        </td>
                        <td>{turno.medico_solicitante || '—'}</td>
                        <td>{turno.orden_escaneada ? 'Cargada' : '—'}</td>
                        <td>
                          <span
                            className={iStyles.estadoPill}
                            style={{ backgroundColor: getEstadoColor(turno.estado) }}
                          >
                            {turno.estado}
                          </span>
                        </td>
                        <td>
                          <div className={iStyles.turnoActions}>
                            {turno.estado === 'pendiente' && (
                              <>
                                <Button
                                  type="button"
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => cambiarEstado(turno.id, 'confirmado')}
                                >
                                  Confirmar
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  onClick={() => cambiarEstado(turno.id, 'completado')}
                                >
                                  Completar
                                </Button>
                              </>
                            )}
                            {turno.estado === 'confirmado' && (
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => cambiarEstado(turno.id, 'completado')}
                              >
                                Completar
                              </Button>
                            )}
                            {turno.estado !== 'cancelado' && (
                              <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                onClick={() => cancelarTurno(turno.id)}
                              >
                                Cancelar
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {turnos.length === 0 && (
                  <EmptyState
                    icon="📅"
                    title="Sin turnos"
                    message="No hay turnos con los filtros aplicados. Creá uno arriba."
                  />
                )}
              </div>
            )}
        </Card>
      </div>
    </AppShell>
  );
};

export default GestionTurnosImagenes; 
