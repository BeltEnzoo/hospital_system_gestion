import React, { useState, useEffect } from 'react';
import SidebarImagenes from '../components/SidebarImagenes';
import { ESTUDIOS_IMAGEN } from '../constants/imagenesEstudios';
import { notifyImagenesOrdenesUpdated } from '../utils/imagenesEvents';
import styles from './GestionOrdenesImagenes.module.css';

const GestionOrdenesImagenes = () => {
  const [ordenes, setOrdenes] = useState([]);
  const [estadisticas, setEstadisticas] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mostrarModal, setMostrarModal] = useState(false);
  const [ordenSeleccionada, setOrdenSeleccionada] = useState(null);

  const [filtros, setFiltros] = useState({
    estado: '',
    tipo_estudio: ''
  });

  const [formularioActualizar, setFormularioActualizar] = useState({
    estado: '',
    observaciones_clinicas: '',
    resultado_imagen: ''
  });

  useEffect(() => {
    cargarOrdenes();
    cargarEstadisticas();
  }, [filtros]);

  const cargarOrdenes = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      let url = `${import.meta.env.VITE_API_URL}/ordenes-imagenes/imagenes?`;
      const params = new URLSearchParams();
      
      if (filtros.estado) params.append('estado', filtros.estado);
      if (filtros.tipo_estudio) params.append('tipo_estudio', filtros.tipo_estudio);
      
      const response = await fetch(url + params.toString(), {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setOrdenes(data);
      } else {
        setError('Error al cargar Órdenes');
      }
    } catch (error) {
      console.error('Error:', error);
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const cargarEstadisticas = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/ordenes-imagenes/imagenes/estadisticas`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setEstadisticas(data.estadisticas);
      }
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
    }
  };

  const abrirModal = (orden) => {
    console.log('🔍 Abriendo modal para orden:', orden);
    setOrdenSeleccionada(orden);
    setFormularioActualizar({
      estado: orden.estado,
      observaciones_clinicas: orden.observaciones_clinicas || '',
      resultado_imagen: orden.resultado_imagen || ''
    });
    setMostrarModal(true);
    console.log('✅ Modal abierto, estado:', { ordenSeleccionada: orden, formularioActualizar: {
      estado: orden.estado,
      observaciones_clinicas: orden.observaciones_clinicas || '',
      resultado_imagen: orden.resultado_imagen || ''
    }});
  };

  const cerrarModal = () => {
    setMostrarModal(false);
    setOrdenSeleccionada(null);
    setFormularioActualizar({
      estado: '',
      observaciones_clinicas: '',
      resultado_imagen: ''
    });
  };

  const actualizarOrden = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      const response = await fetch(`${import.meta.env.VITE_API_URL}/ordenes-imagenes/imagenes/${ordenSeleccionada.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formularioActualizar)
      });

      if (response.ok) {
        alert('Orden actualizada exitosamente');
        cerrarModal();
        cargarOrdenes();
        cargarEstadisticas();
        notifyImagenesOrdenesUpdated();
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Error al actualizar orden');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const cancelarOrden = async (ordenId) => {
    if (!confirm('¿Está seguro de que desea cancelar esta orden?')) {
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      const response = await fetch(`${import.meta.env.VITE_API_URL}/ordenes-imagenes/imagenes/${ordenId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        alert('Orden cancelada exitosamente');
        cargarOrdenes();
        cargarEstadisticas();
        notifyImagenesOrdenesUpdated();
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Error al cancelar orden');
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

  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'pendiente': return '#ffc107';
      case 'en_proceso': return '#17a2b8';
      case 'completada': return '#28a745';
      case 'cancelada': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const getTipoEstudioIcon = (tipo) => {
    switch (tipo) {
      case 'tomografia': return '🖥️';
      case 'mamografia': return '📷';
      case 'ecografia': return '🔍';
      case 'radiografia': return '📋';
      default: return '🏥';
    }
  };

  const getTipoEstudioNombre = (tipo) => {
    switch (tipo) {
      case 'tomografia': return 'Tomografía';
      case 'mamografia': return 'Mamografía';
      case 'ecografia': return 'Ecografía';
      case 'radiografia': return 'Radiografía';
      default: return tipo;
    }
  };

  return (
    <div className={styles.container}>
      <SidebarImagenes />
      <div className={styles.mainContent}>
        <div className={styles.header}>
          <h1>🖼️ Gestión de Órdenes de Imágenes</h1>
          <div className={styles.headerInfo}>
            <span className={styles.date}>
              {new Date().toLocaleDateString('es-AR', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </span>
          </div>
        </div>

        <div className={styles.content}>
          {/* Estadísticas */}
          <div className={styles.statsSection}>
            <h3>📊 Estadísticas de Órdenes</h3>
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <div className={styles.statIcon}>📋</div>
                <div className={styles.statInfo}>
                  <div className={styles.statValue}>{estadisticas.total_ordenes || 0}</div>
                  <div className={styles.statLabel}>Total Órdenes</div>
                </div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statIcon}>⏳</div>
                <div className={styles.statInfo}>
                  <div className={styles.statValue}>{estadisticas.ordenes_pendientes || 0}</div>
                  <div className={styles.statLabel}>Pendientes</div>
                </div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statIcon}>🔄</div>
                <div className={styles.statInfo}>
                  <div className={styles.statValue}>{estadisticas.ordenes_en_proceso || 0}</div>
                  <div className={styles.statLabel}>En Proceso</div>
                </div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statIcon}>✅</div>
                <div className={styles.statInfo}>
                  <div className={styles.statValue}>{estadisticas.ordenes_completadas || 0}</div>
                  <div className={styles.statLabel}>Completadas</div>
                </div>
              </div>
            </div>
          </div>

          {/* Filtros */}
          <div className={styles.filtrosSection}>
            <h3>🔍 Filtros</h3>
            <div className={styles.filtrosGrid}>
              <div className={styles.filtroItem}>
                <label>Estado:</label>
                <select
                  value={filtros.estado}
                  onChange={(e) => setFiltros({...filtros, estado: e.target.value})}
                  className={styles.selectFiltro}
                >
                  <option value="">Todos</option>
                  <option value="pendiente">Pendiente</option>
                  <option value="en_proceso">En Proceso</option>
                  <option value="completada">Completada</option>
                  <option value="cancelada">Cancelada</option>
                </select>
              </div>
              <div className={styles.filtroItem}>
                <label>Tipo de Estudio:</label>
                <select
                  value={filtros.tipo_estudio}
                  onChange={(e) => setFiltros({...filtros, tipo_estudio: e.target.value})}
                  className={styles.selectFiltro}
                >
                  <option value="">Todos</option>
                  {ESTUDIOS_IMAGEN.map((e) => (
                    <option key={e.tipo} value={e.tipo}>{e.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Tabla de Órdenes */}
          <div className={styles.tablaSection}>
            <h3>📋 Órdenes Médicas</h3>
            {loading ? (
              <div className={styles.loadingState}>
                <div className={styles.loadingSpinner}></div>
                <p>Cargando Órdenes...</p>
              </div>
            ) : (
              <div className={styles.tablaContainer}>
                <table className={styles.tabla}>
                  <thead>
                    <tr>
                      <th>Paciente</th>
                      <th>DNI</th>
                      <th>Médico</th>
                      <th>Estudio</th>
                      <th>Fecha</th>
                      <th>Estado</th>
                      <th>CAPS</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ordenes.map(orden => (
                      <tr key={orden.id}>
                        <td>{orden.paciente_nombre}</td>
                        <td>{orden.paciente_dni}</td>
                        <td>
                          <span style={{ color: '#667eea', fontWeight: '500' }}>
                            👨‍⚕️ {orden.medico_nombre}
                          </span>
                        </td>
                        <td>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                            {getTipoEstudioIcon(orden.tipo_estudio)}
                            {getTipoEstudioNombre(orden.tipo_estudio)}
                          </span>
                        </td>
                        <td>{formatearFecha(orden.created_at)}</td>
                        <td>
                          <span
                            style={{
                              backgroundColor: getEstadoColor(orden.estado),
                              color: 'white',
                              padding: '4px 8px',
                              borderRadius: '4px',
                              fontSize: '12px',
                              fontWeight: 'bold'
                            }}
                          >
                            {orden.estado.charAt(0).toUpperCase() + orden.estado.slice(1)}
                          </span>
                        </td>
                        <td>
                          {orden.caps_nombre ? (
                            <span style={{
                              color: '#ff9800',
                              fontSize: '12px',
                              fontWeight: '500',
                              background: '#fff3e0',
                              padding: '4px 8px',
                              borderRadius: '12px',
                              border: '1px solid #ffcc02',
                              display: 'inline-block'
                            }}>
                              🏘️ {orden.caps_nombre}
                            </span>
                          ) : (
                            <span style={{
                              color: '#6c63ff',
                              fontSize: '12px',
                              fontWeight: '500',
                              background: '#f0f0ff',
                              padding: '4px 8px',
                              borderRadius: '12px',
                              border: '1px solid #d0d0ff',
                              display: 'inline-block'
                            }}>
                              🏥 Hospital
                            </span>
                          )}
                        </td>
                        <td>
                          <div className={styles.acciones}>
                            <button 
                              className={styles.botonAccion} 
                              title="Editar"
                              onClick={() => abrirModal(orden)}
                            >
                              ✏️
                            </button>
                            {orden.estado !== 'cancelada' && (
                              <button 
                                className={styles.botonAccion} 
                                title="Cancelar"
                                onClick={() => cancelarOrden(orden.id)}
                                style={{ color: '#dc3545' }}
                              >
                                ❌
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {ordenes.length === 0 && (
                  <div className={styles.emptyState}>
                    <div className={styles.emptyIcon}>📋</div>
                    <h4>No hay Órdenes médicas</h4>
                    <p>Las Órdenes que creen los médicos aparecerán aquí</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal para editar orden */}
      {mostrarModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h3>⚠️ Editar Orden de Imágenes</h3>
              <button onClick={cerrarModal} className={styles.modalClose}>×</button>
            </div>
            <form onSubmit={actualizarOrden} className={styles.modalForm}>
              <div className={styles.campoFormulario}>
                <label className={styles.label}>
                  📋 Estado:
                </label>
                <select
                  value={formularioActualizar.estado}
                  onChange={(e) => setFormularioActualizar({...formularioActualizar, estado: e.target.value})}
                  className={styles.select}
                  required
                >
                  <option value="pendiente">Pendiente</option>
                  <option value="en_proceso">En Proceso</option>
                  <option value="completada">Completada</option>
                  <option value="cancelada">Cancelada</option>
                </select>
              </div>

              <div className={styles.campoFormulario}>
                <label className={styles.label}>
                  📝 Observaciones Clínicas:
                </label>
                <textarea
                  value={formularioActualizar.observaciones_clinicas}
                  onChange={(e) => setFormularioActualizar({...formularioActualizar, observaciones_clinicas: e.target.value})}
                  rows="4"
                  className={styles.textarea}
                  placeholder="Observaciones clínicas..."
                />
              </div>

              <div className={styles.campoFormulario}>
                <label className={styles.label}>
                  🖼️ Resultado de Imagen:
                </label>
                <input
                  type="text"
                  value={formularioActualizar.resultado_imagen}
                  onChange={(e) => setFormularioActualizar({...formularioActualizar, resultado_imagen: e.target.value})}
                  className={styles.input}
                  placeholder="URL o ruta de la imagen del resultado..."
                />
              </div>

              <div className={styles.modalFooter}>
                <button type="submit" className={styles.botonCrear} disabled={loading}>
                  {loading ? 'Actualizando...' : '💾 Actualizar Orden'}
                </button>
                <button type="button" className={styles.botonCancelar} onClick={cerrarModal}>
                  ❌ Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionOrdenesImagenes; 
