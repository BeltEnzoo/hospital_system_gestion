import React, { useState, useEffect } from 'react';
import SidebarMedico from '../components/SidebarMedico';
import Modal from '../components/Modal';
import styles from './MisRecetas.module.css';

const MisRecetas = () => {
  const [recetas, setRecetas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedReceta, setSelectedReceta] = useState(null);
  const [filterEstado, setFilterEstado] = useState('todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [stats, setStats] = useState({
    total_recetas: 0,
    recetas_pendientes: 0,
    recetas_procesadas: 0,
    recetas_entregadas: 0,
    recetas_hoy: 0
  });

  useEffect(() => {
    fetchMisRecetas();
    fetchStats();
  }, [filterEstado]);

  const fetchMisRecetas = async () => {
    try {
      const token = localStorage.getItem('token');
      const url = filterEstado === 'todos' 
        ? `${import.meta.env.VITE_API_URL}/medico/mis-recetas`
        : `${import.meta.env.VITE_API_URL}/medico/mis-recetas/estado/${filterEstado}`;
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setRecetas(data);
      } else {
        console.error('Error al cargar mis recetas');
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/medico/mis-recetas/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setStats({
          total_recetas: Number(data.total_recetas) || 0,
          recetas_pendientes: Number(data.recetas_pendientes) || 0,
          recetas_procesadas: Number(data.recetas_procesadas) || 0,
          recetas_entregadas: Number(data.recetas_entregadas) || 0,
          recetas_hoy: Number(data.recetas_hoy) || 0,
        });
      } else {
        console.error('Error al cargar estadísticas:', response.status);
      }
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
    }
  };

  const fetchRecetaDetalle = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/medico/mis-recetas/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setSelectedReceta(data);
        setShowModal(true);
      } else {
        console.error('Error al cargar detalle de receta');
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const cancelarReceta = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres cancelar esta receta? Esta acción no se puede deshacer.')) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${import.meta.env.VITE_API_URL}/medico/mis-recetas/${id}/cancelar`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          alert('Receta cancelada exitosamente');
          fetchMisRecetas();
          fetchStats();
          setShowModal(false);
        } else {
          const errorData = await response.json();
          alert(`Error: ${errorData.message}`);
        }
      } catch (error) {
        console.error('Error:', error);
        alert('Error al cancelar la receta');
      }
    }
  };

  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'pendiente': return '#ff9800';
      case 'procesada': return '#2196f3';
      case 'entregada': return '#4caf50';
      case 'cancelada': return '#f44336';
      case 'sin_stock': return '#f44336';
      default: return '#757575';
    }
  };

  const getEstadoText = (estado) => {
    switch (estado) {
      case 'pendiente': return 'Pendiente';
      case 'procesada': return 'Procesada';
      case 'entregada': return 'Entregada';
      case 'cancelada': return 'Cancelada';
      case 'sin_stock': return 'Sin Stock';
      default: return estado;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredRecetas = recetas.filter(receta => {
    const searchLower = searchTerm.toLowerCase();
    return (
      receta.paciente_nombre?.toLowerCase().includes(searchLower) ||
      receta.paciente_dni?.includes(searchTerm)
    );
  });

  return (
    <div className={styles.misRecetas}>
      <SidebarMedico />
      
      <main className={styles.mainMisRecetas}>
        <div className={styles.recetasCard}>
          {/* Header */}
          <div className={styles.header}>
            <div className={styles.headerInfo}>
              <h1>📋 Mis Recetas</h1>
              <p>Gestiona las recetas que has generado</p>
            </div>
          </div>

          {/* Estadísticas */}
          <div className={styles.statsContainer}>
            <div className={styles.statCard}>
              <div className={styles.statIcon}>📊</div>
              <div className={styles.statInfo}>
                <h3>Total Recetas</h3>
                <span className={styles.statNumber}>{stats.total_recetas}</span>
              </div>
            </div>
            
            <div className={styles.statCard}>
              <div className={styles.statIcon}>⏳</div>
              <div className={styles.statInfo}>
                <h3>Pendientes</h3>
                <span className={styles.statNumber}>{stats.recetas_pendientes}</span>
              </div>
            </div>
            
            <div className={styles.statCard}>
              <div className={styles.statIcon}>✅</div>
              <div className={styles.statInfo}>
                <h3>Procesadas</h3>
                <span className={styles.statNumber}>{stats.recetas_procesadas}</span>
              </div>
            </div>
            
            <div className={styles.statCard}>
              <div className={styles.statIcon}>📅</div>
              <div className={styles.statInfo}>
                <h3>Hoy</h3>
                <span className={styles.statNumber}>{stats.recetas_hoy}</span>
              </div>
            </div>
          </div>

          {/* Filtros */}
          <div className={styles.filtersContainer}>
            <div className={styles.searchBox}>
              <input
                type="text"
                placeholder="Buscar por paciente..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={styles.searchInput}
              />
            </div>
            
            <div className={styles.filterButtons}>
              <button
                className={`${styles.filterBtn} ${filterEstado === 'todos' ? styles.active : ''}`}
                onClick={() => setFilterEstado('todos')}
              >
                Todas
              </button>
              <button
                className={`${styles.filterBtn} ${filterEstado === 'pendiente' ? styles.active : ''}`}
                onClick={() => setFilterEstado('pendiente')}
              >
                Pendientes
              </button>
              <button
                className={`${styles.filterBtn} ${filterEstado === 'procesada' ? styles.active : ''}`}
                onClick={() => setFilterEstado('procesada')}
              >
                Procesadas
              </button>
              <button
                className={`${styles.filterBtn} ${filterEstado === 'entregada' ? styles.active : ''}`}
                onClick={() => setFilterEstado('entregada')}
              >
                Entregadas
              </button>
            </div>
            
            <button
              className={styles.refreshBtn}
              onClick={() => {
                fetchMisRecetas();
                fetchStats();
              }}
            >
              🔄 Actualizar
            </button>
          </div>

          {/* Lista de Recetas */}
          <div className={styles.recetasList}>
            {loading ? (
              <div className={styles.loading}>Cargando mis recetas...</div>
            ) : filteredRecetas.length === 0 ? (
              <div className={styles.emptyState}>
                <span className={styles.emptyIcon}>📋</span>
                <h3>No hay recetas</h3>
                <p>No se encontraron recetas con los filtros aplicados</p>
              </div>
            ) : (
              filteredRecetas.map((receta) => (
                <div key={receta.id} className={styles.recetaCard}>
                  <div className={styles.recetaHeader}>
                    <div className={styles.recetaInfo}>
                      <h3>Receta #{receta.id}</h3>
                      <div className={styles.patientInfo}>
                        <strong>Paciente:</strong> {receta.paciente_nombre} (DNI: {receta.paciente_dni})
                      </div>
                      <div className={styles.recetaMeta}>
                        <span><strong>Fecha:</strong> {formatDate(receta.fecha_prescripcion)}</span>
                        <span><strong>Medicamentos:</strong> {receta.total_medicamentos}</span>
                      </div>
                    </div>
                    
                    <div className={styles.recetaStatus}>
                      <span 
                        className={styles.statusBadge}
                        style={{ backgroundColor: getEstadoColor(receta.estado) }}
                      >
                        {getEstadoText(receta.estado)}
                      </span>
                    </div>
                  </div>
                  
                  {receta.observaciones && (
                    <div className={styles.observaciones}>
                      <strong>Observaciones:</strong> {receta.observaciones}
                    </div>
                  )}
                  
                  <div className={styles.recetaActions}>
                    <button
                      className={styles.actionBtn}
                      onClick={() => fetchRecetaDetalle(receta.id)}
                    >
                      👁️ Ver Detalle
                    </button>
                    
                    {receta.estado === 'pendiente' && (
                      <button
                        className={`${styles.actionBtn} ${styles.cancelBtn}`}
                        onClick={() => cancelarReceta(receta.id)}
                      >
                        ❌ Cancelar
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>

      {/* Modal de Detalle */}
      {showModal && selectedReceta && (
        <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
          <div className={styles.modalContent}>
            <h2>📋 Detalle de Receta #{selectedReceta.id}</h2>
            
            <div className={styles.modalSection}>
              <h3>👤 Información del Paciente</h3>
              <p><strong>Nombre:</strong> {selectedReceta.paciente_nombre}</p>
              <p><strong>DNI:</strong> {selectedReceta.paciente_dni}</p>
            </div>
            
            <div className={styles.modalSection}>
              <h3>📅 Información de la Receta</h3>
              <p><strong>Fecha de Prescripción:</strong> {formatDate(selectedReceta.fecha_prescripcion)}</p>
              <p><strong>Estado:</strong> {getEstadoText(selectedReceta.estado)}</p>
              {selectedReceta.fecha_procesamiento && (
                <p><strong>Fecha de Procesamiento:</strong> {formatDate(selectedReceta.fecha_procesamiento)}</p>
              )}
              {selectedReceta.fecha_entrega && (
                <p><strong>Fecha de Entrega:</strong> {formatDate(selectedReceta.fecha_entrega)}</p>
              )}
            </div>
            
            <div className={styles.modalSection}>
              <h3>💊 Medicamentos Prescritos</h3>
              <div className={styles.medicamentosList}>
                {selectedReceta.medicamentos?.map((med, index) => (
                  <div key={index} className={styles.medicamentoItem}>
                    <div className={styles.medicamentoInfo}>
                      <h4>{med.medicamento_nombre}</h4>
                      <p><strong>Laboratorio:</strong> {med.laboratorio}</p>
                      <p><strong>Concentración:</strong> {med.concentracion}</p>
                      <p><strong>Forma:</strong> {med.forma_farmaceutica}</p>
                      <p><strong>Cantidad:</strong> {med.cantidad}</p>
                      <p><strong>Dosis:</strong> {med.dosis}</p>
                      <p><strong>Precio:</strong> ${med.precio}</p>
                    </div>
                    
                    {med.instrucciones && (
                      <div className={styles.instrucciones}>
                        <strong>Instrucciones:</strong> {med.instrucciones}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            
            {selectedReceta.observaciones && (
              <div className={styles.modalSection}>
                <h3>📝 Observaciones</h3>
                <p>{selectedReceta.observaciones}</p>
              </div>
            )}
            
            <div className={styles.modalActions}>
              {selectedReceta.estado === 'pendiente' && (
                <button
                  className={styles.modalCancelBtn}
                  onClick={() => cancelarReceta(selectedReceta.id)}
                >
                  ❌ Cancelar Receta
                </button>
              )}
              <button
                className={styles.modalCloseBtn}
                onClick={() => setShowModal(false)}
              >
                Cerrar
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default MisRecetas; 
