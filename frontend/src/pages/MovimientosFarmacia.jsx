import React, { useState, useEffect, useRef } from 'react';
import SidebarFarmacia from '../components/SidebarFarmacia';
import styles from './MovimientosFarmacia.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const MovimientosFarmacia = () => {
  const [movimientos, setMovimientos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTipo, setFilterTipo] = useState('');
  const [filterMotivo, setFilterMotivo] = useState('');
  const [filterFechaDesde, setFilterFechaDesde] = useState('');
  const [filterFechaHasta, setFilterFechaHasta] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    entradas: 0,
    salidas: 0,
    hoy: 0
  });

  const searchTimeoutRef = useRef(null);

  useEffect(() => {
    fetchMovimientos();
  }, []);

  useEffect(() => {
    // Debounce para la búsqueda
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    searchTimeoutRef.current = setTimeout(() => {
      fetchMovimientos();
    }, 300);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchTerm, filterTipo, filterMotivo, filterFechaDesde, filterFechaHasta]);

  const fetchMovimientos = async () => {
    setLoading(true);
    setError('');
    
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      
      if (searchTerm) params.append('search', searchTerm);
      if (filterTipo) params.append('tipo', filterTipo);
      if (filterMotivo) params.append('motivo', filterMotivo);
      if (filterFechaDesde) params.append('fecha_desde', filterFechaDesde);
      if (filterFechaHasta) params.append('fecha_hasta', filterFechaHasta);
      
      const response = await fetch(`${API}/farmacia/movimientos?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        setMovimientos(data);
        calculateStats(data);
      } else {
        setError('Error al cargar movimientos');
      }
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (data) => {
    const total = data.length;
    const entradas = data.filter(m => m.tipo_movimiento === 'entrada').length;
    const salidas = data.filter(m => m.tipo_movimiento === 'salida').length;
    const hoy = data.filter(m => {
      const today = new Date();
      const movDate = new Date(m.fecha_movimiento);
      return movDate.toDateString() === today.toDateString();
    }).length;

    setStats({ total, entradas, salidas, hoy });
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Fecha no especificada';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Fecha inválida';
    }
  };

  const formatTimeAgo = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffInDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
      
      if (diffInDays === 0) return 'Hoy';
      if (diffInDays === 1) return 'Ayer';
      if (diffInDays < 7) return `Hace ${diffInDays} días`;
      if (diffInDays < 30) return `Hace ${Math.floor(diffInDays / 7)} semanas`;
      return `Hace ${Math.floor(diffInDays / 30)} meses`;
    } catch {
      return '';
    }
  };

  const getMotivoLabel = (motivo) => {
    const motivos = {
      'compra': 'Compra',
      'donacion': 'Donación',
      'devolucion': 'Devolución',
      'ajuste': 'Ajuste de inventario',
      'dispensacion': 'Dispensación',
      'vencimiento': 'Vencimiento',
      'perdida': 'Pérdida'
    };
    return motivos[motivo] || motivo;
  };

  const exportToCSV = () => {
    const headers = ['Fecha', 'Tipo', 'Medicamento', 'Cantidad', 'Motivo', 'Observaciones', 'Usuario'];
    const csvContent = [
      headers.join(','),
      ...movimientos.map(m => [
        formatDate(m.fecha_movimiento),
        m.tipo_movimiento === 'entrada' ? 'Entrada' : 'Salida',
        m.nombre_medicamento || 'No especificado',
        m.cantidad,
        getMotivoLabel(m.motivo),
        m.observaciones || '',
        m.usuario_interno_id || 'No especificado'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `movimientos_farmacia_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setFilterTipo('');
    setFilterMotivo('');
    setFilterFechaDesde('');
    setFilterFechaHasta('');
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <SidebarFarmacia />
        <main className={styles.mainContent}>
          <div className={styles.loadingContainer}>
            <div className={styles.loadingSpinner}></div>
            <p>Cargando movimientos...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <SidebarFarmacia />
      <main className={styles.mainContent}>
        <div className={styles.header}>
          <div className={styles.headerContent}>
            <h1>📊 Historial de Movimientos</h1>
            <p>Gestión completa de entradas y salidas de stock</p>
          </div>
          <div className={styles.headerActions}>
            <button 
              className={styles.exportButton}
              onClick={exportToCSV}
              disabled={movimientos.length === 0}
            >
              📄 Exportar CSV
            </button>
            <button 
              className={styles.filtersButton}
              onClick={() => setShowFilters(!showFilters)}
            >
              🔍 {showFilters ? 'Ocultar' : 'Mostrar'} Filtros
            </button>
          </div>
        </div>

        {/* Estadísticas */}
        <div className={styles.statsContainer}>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>📊</div>
            <div className={styles.statInfo}>
              <span className={styles.statValue}>{stats.total}</span>
              <span className={styles.statLabel}>Total Movimientos</span>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>➕</div>
            <div className={styles.statInfo}>
              <span className={styles.statValue}>{stats.entradas}</span>
              <span className={styles.statLabel}>Entradas</span>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>➖</div>
            <div className={styles.statInfo}>
              <span className={styles.statValue}>{stats.salidas}</span>
              <span className={styles.statLabel}>Salidas</span>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>📅</div>
            <div className={styles.statInfo}>
              <span className={styles.statValue}>{stats.hoy}</span>
              <span className={styles.statLabel}>Hoy</span>
            </div>
          </div>
        </div>

        {/* Filtros */}
        {showFilters && (
          <div className={styles.filtersContainer}>
            <div className={styles.filtersGrid}>
              <div className={styles.filterGroup}>
                <label>Buscar</label>
                <input
                  type="text"
                  placeholder="Medicamento, motivo, observaciones..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={styles.filterInput}
                />
              </div>
              
              <div className={styles.filterGroup}>
                <label>Tipo de Movimiento</label>
                <select
                  value={filterTipo}
                  onChange={(e) => setFilterTipo(e.target.value)}
                  className={styles.filterSelect}
                >
                  <option value="">Todos los tipos</option>
                  <option value="entrada">Entrada</option>
                  <option value="salida">Salida</option>
                </select>
              </div>
              
              <div className={styles.filterGroup}>
                <label>Motivo</label>
                <select
                  value={filterMotivo}
                  onChange={(e) => setFilterMotivo(e.target.value)}
                  className={styles.filterSelect}
                >
                  <option value="">Todos los motivos</option>
                  <option value="compra">Compra</option>
                  <option value="donacion">Donación</option>
                  <option value="devolucion">Devolución</option>
                  <option value="ajuste">Ajuste de inventario</option>
                  <option value="dispensacion">Dispensación</option>
                  <option value="vencimiento">Vencimiento</option>
                  <option value="perdida">Pérdida</option>
                </select>
              </div>
              
              <div className={styles.filterGroup}>
                <label>Fecha Desde</label>
                <input
                  type="date"
                  value={filterFechaDesde}
                  onChange={(e) => setFilterFechaDesde(e.target.value)}
                  className={styles.filterInput}
                />
              </div>
              
              <div className={styles.filterGroup}>
                <label>Fecha Hasta</label>
                <input
                  type="date"
                  value={filterFechaHasta}
                  onChange={(e) => setFilterFechaHasta(e.target.value)}
                  className={styles.filterInput}
                />
              </div>
              
              <div className={styles.filterGroup}>
                <label>&nbsp;</label>
                <button 
                  className={styles.clearFiltersButton}
                  onClick={clearFilters}
                >
                  🗑️ Limpiar Filtros
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Lista de movimientos */}
        <div className={styles.movimientosContainer}>
          {error ? (
            <div className={styles.errorContainer}>
              <span className={styles.errorIcon}>⚠️</span>
              <p>{error}</p>
            </div>
          ) : movimientos.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>📊</div>
              <h3>No hay movimientos</h3>
              <p>
                {searchTerm || filterTipo || filterMotivo || filterFechaDesde || filterFechaHasta
                  ? 'No se encontraron movimientos con los filtros aplicados'
                  : 'No hay movimientos registrados en el sistema'
                }
              </p>
              {(searchTerm || filterTipo || filterMotivo || filterFechaDesde || filterFechaHasta) && (
                <button 
                  className={styles.clearFiltersButton}
                  onClick={clearFilters}
                >
                  🗑️ Limpiar Filtros
                </button>
              )}
            </div>
          ) : (
            <div className={styles.movimientosGrid}>
              {movimientos.map(movimiento => (
                <div key={movimiento.id} className={styles.movimientoCard}>
                  <div className={styles.movimientoHeader}>
                    <div className={styles.movimientoDate}>
                      <span className={styles.dateIcon}>📅</span>
                      <div>
                        <span className={styles.dateValue}>
                          {formatDate(movimiento.fecha_movimiento)}
                        </span>
                        <span className={styles.timeAgo}>
                          {formatTimeAgo(movimiento.fecha_movimiento)}
                        </span>
                      </div>
                    </div>
                    <div className={styles.movimientoType}>
                      <span className={`${styles.typeBadge} ${movimiento.tipo_movimiento === 'entrada' ? styles.entrada : styles.salida}`}>
                        {movimiento.tipo_movimiento === 'entrada' ? '➕ Entrada' : '➖ Salida'}
                      </span>
                    </div>
                  </div>
                  
                  <div className={styles.movimientoContent}>
                    <div className={styles.movimientoSection}>
                      <h5 className={styles.sectionTitle}>
                        <span className={styles.sectionIcon}>💊</span>
                        Medicamento
                      </h5>
                      <p className={styles.sectionContent}>
                        {movimiento.nombre_medicamento || 'No especificado'}
                      </p>
                    </div>
                    
                    <div className={styles.movimientoDetails}>
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>Cantidad:</span>
                        <span className={styles.detailValue}>
                          {movimiento.cantidad} unidades
                        </span>
                      </div>
                      
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>Motivo:</span>
                        <span className={styles.detailValue}>
                          {getMotivoLabel(movimiento.motivo) || 'No especificado'}
                        </span>
                      </div>
                      
                      {movimiento.observaciones && (
                        <div className={styles.detailItem}>
                          <span className={styles.detailLabel}>Observaciones:</span>
                          <span className={styles.detailValue}>
                            {movimiento.observaciones}
                          </span>
                        </div>
                      )}
                      
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>Usuario:</span>
                        <span className={styles.detailValue}>
                          {movimiento.usuario_interno_id || 'No especificado'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default MovimientosFarmacia; 
