import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SidebarFarmacia from '../components/SidebarFarmacia';
import Modal from '../components/Modal';
import styles from './ControlStockFarmacia.module.css';

const ControlStockFarmacia = () => {
  const [stock, setStock] = useState([]);
  const [movimientos, setMovimientos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEstado, setFilterEstado] = useState('');
  const [tipoMovimiento, setTipoMovimiento] = useState('entrada');
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    medicamento_id: '',
    cantidad: 0,
    motivo: '',
    observaciones: ''
  });

  useEffect(() => {
    fetchStock();
    fetchMovimientos();
  }, []);

  const fetchStock = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/farmacia/stock`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setStock(data);
      } else {
        console.error('Error al cargar stock');
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMovimientos = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/farmacia/movimientos`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setMovimientos(data);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/farmacia/movimientos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          tipo_movimiento: tipoMovimiento
        })
      });

      if (response.ok) {
        setShowModal(false);
        resetForm();
        fetchStock();
        fetchMovimientos();
      } else {
        console.error('Error al registrar movimiento');
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      medicamento_id: '',
      cantidad: 0,
      motivo: '',
      observaciones: ''
    });
    setTipoMovimiento('entrada');
  };

  const openModal = (tipo) => {
    setTipoMovimiento(tipo);
    resetForm();
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    resetForm();
  };

  const getEstadoStock = (stock, stockMinimo) => {
    if (stock <= 0) return 'sin-stock';
    // Si stock_minimo es null o undefined, usar 10 como valor por defecto
    const minimo = stockMinimo || 10;
    if (stock <= minimo) return 'stock-bajo';
    return 'normal';
  };

  const getEstadoText = (estado) => {
    switch (estado) {
      case 'sin-stock': return 'Sin Stock';
      case 'stock-bajo': return 'Stock Bajo';
      case 'normal': return 'Normal';
      default: return 'Normal';
    }
  };

  const filteredStock = stock.filter(item => {
    const matchesSearch = item.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (item.laboratorio && item.laboratorio.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesEstado = !filterEstado || getEstadoStock(item.stock, item.stock_minimo) === filterEstado;
    return matchesSearch && matchesEstado;
  });

  const stockBajo = stock.filter(item => {
    const minimo = item.stock_minimo || 10;
    return item.stock > 0 && item.stock <= minimo;
  }).length;
  const sinStock = stock.filter(item => item.stock <= 0).length;

  if (loading) {
    return (
      <div className={styles.controlStock}>
        <SidebarFarmacia />
        <main className={styles.mainContent}>
          <div className={styles.loading}>Cargando stock...</div>
        </main>
      </div>
    );
  }

  return (
    <div className={styles.controlStock}>
      <SidebarFarmacia />
      
      <main className={styles.mainContent}>
        {/* Header fuera del container */}
        <div className={styles.header}>
          <h1>📦 Control de Stock</h1>
          <div className={styles.headerActions}>
            <button onClick={() => openModal('entrada')} className={styles.addButton}>
              ➕ Entrada de Stock
            </button>
            <button onClick={() => openModal('salida')} className={styles.removeButton}>
              ➖ Salida de Stock
            </button>
          </div>
        </div>

        <div className={styles.container}>
          {/* Alertas */}
          <div className={styles.alertas}>
            {stockBajo > 0 && (
              <div className={styles.alerta}>
                <span className={styles.alertaIcon}>⚠️</span>
                <span>{stockBajo} medicamentos con stock bajo</span>
              </div>
            )}
            {sinStock > 0 && (
              <div className={`${styles.alerta} ${styles.alertaCritica}`}>
                <span className={styles.alertaIcon}>⚠️</span>
                <span>{sinStock} medicamentos sin stock</span>
              </div>
            )}
          </div>

          {/* Filtros */}
          <div className={styles.filters}>
            <div className={styles.searchBox}>
              <input
                type="text"
                placeholder="Buscar por nombre o laboratorio..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={styles.searchInput}
              />
            </div>
            
            <div className={styles.filterBox}>
              <select
                value={filterEstado}
                onChange={(e) => setFilterEstado(e.target.value)}
                className={styles.filterSelect}
              >
                <option value="">Todos los estados</option>
                <option value="normal">Stock Normal</option>
                <option value="stock-bajo">Stock Bajo</option>
                <option value="sin-stock">Sin Stock</option>
              </select>
            </div>
          </div>

          {/* Tabla de stock */}
          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Medicamento</th>
                  <th>Laboratorio</th>
                  <th>Stock Actual</th>
                  <th>Stock Mínimo</th>
                  <th>Estado</th>
                  <th>Último Movimiento</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredStock.map(item => {
                  const estado = getEstadoStock(item.stock, item.stock_minimo);
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className={styles.medicamentoInfo}>
                          <strong>{item.nombre}</strong>
                          {item.concentracion && (
                            <span className={styles.concentracion}>{item.concentracion}</span>
                          )}
                        </div>
                      </td>
                      <td>
                        {item.laboratorio ? (
                          item.laboratorio
                        ) : (
                          <span className={styles.noEspecificado}>No especificado</span>
                        )}
                      </td>
                      <td>
                        <span className={`${styles.stock} ${styles[estado]}`}>
                          {item.stock}
                        </span>
                      </td>
                      <td>
                        {item.stock_minimo ? (
                          item.stock_minimo
                        ) : (
                          <span className={styles.noEspecificado}>10</span>
                        )}
                      </td>
                      <td>
                        <span className={`${styles.badge} ${styles[estado]}`}>
                          {getEstadoText(estado)}
                        </span>
                      </td>
                      <td>
                        {item.ultimo_movimiento ? (
                          <span className={styles.fecha}>
                            {new Date(item.ultimo_movimiento).toLocaleDateString()}
                          </span>
                        ) : (
                          <span className={styles.sinMovimiento}>Sin movimientos</span>
                        )}
                      </td>
                      <td>
                        <div className={styles.actions}>
                          <button
                            onClick={() => openModal('entrada')}
                            className={styles.actionButton}
                            title="Entrada de stock"
                          >
                            ➕
                          </button>
                          <button
                            onClick={() => openModal('salida')}
                            className={styles.actionButton}
                            title="Salida de stock"
                          >
                            ➖
                          </button>
                          <button
                            onClick={() => navigate(`/farmacia/movimientos/${item.id}`)}
                            className={styles.actionButton}
                            title="Ver historial"
                          >
                            📊
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            
            {filteredStock.length === 0 && (
              <div className={styles.emptyState}>
                <p>No se encontraron medicamentos</p>
              </div>
            )}
          </div>

          {/* Resumen de movimientos recientes */}
          <div className={styles.movimientosRecientes}>
            <div className={styles.movimientosHeader}>
              <div className={styles.movimientosTitle}>
                <h2>📈 Movimientos Recientes</h2>
                <span className={styles.movimientosCount}>
                  {movimientos.length} movimientos totales
                </span>
              </div>
              <button 
                className={styles.verTodosButton}
                onClick={() => navigate('/farmacia/movimientos')}
              >
                📊 Ver Historial Completo
              </button>
            </div>
            
            <div className={styles.movimientosStats}>
              <div className={styles.statItem}>
                <span className={styles.statIcon}>➕</span>
                <div className={styles.statInfo}>
                  <span className={styles.statValue}>
                    {movimientos.filter(m => m.tipo_movimiento === 'entrada').length}
                  </span>
                  <span className={styles.statLabel}>Entradas</span>
                </div>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statIcon}>➖</span>
                <div className={styles.statInfo}>
                  <span className={styles.statValue}>
                    {movimientos.filter(m => m.tipo_movimiento === 'salida').length}
                  </span>
                  <span className={styles.statLabel}>Salidas</span>
                </div>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statIcon}>📅</span>
                <div className={styles.statInfo}>
                  <span className={styles.statValue}>
                    {movimientos.filter(m => {
                      const today = new Date();
                      const movDate = new Date(m.fecha_movimiento);
                      return movDate.toDateString() === today.toDateString();
                    }).length}
                  </span>
                  <span className={styles.statLabel}>Hoy</span>
                </div>
              </div>
            </div>
            
            <div className={styles.movimientosList}>
              {movimientos.length === 0 ? (
                <div className={styles.emptyMovimientos}>
                  <span className={styles.emptyIcon}>📊</span>
                  <p>No hay movimientos registrados</p>
                  <small>Los movimientos aparecerán aquí cuando registres entradas o salidas de stock</small>
                </div>
              ) : (
                movimientos.slice(0, 5).map(movimiento => (
                  <div key={movimiento.id} className={styles.movimientoItem}>
                    <div className={styles.movimientoIcon}>
                      <span className={`${styles.movimientoTipo} ${movimiento.tipo_movimiento === 'entrada' ? styles.entrada : styles.salida}`}>
                        {movimiento.tipo_movimiento === 'entrada' ? '➕' : '➖'}
                      </span>
                    </div>
                    <div className={styles.movimientoInfo}>
                      <div className={styles.movimientoMain}>
                        <span className={styles.movimientoMedicamento}>
                          {movimiento.nombre_medicamento || 'Medicamento no especificado'}
                        </span>
                        <span className={styles.movimientoCantidad}>
                          {movimiento.cantidad} unidades
                        </span>
                      </div>
                      <div className={styles.movimientoDetails}>
                        <span className={styles.movimientoMotivo}>
                          {movimiento.motivo || 'Sin motivo especificado'}
                        </span>
                        <span className={styles.movimientoFecha}>
                          {new Date(movimiento.fecha_movimiento).toLocaleDateString('es-AR', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
            
            {movimientos.length > 5 && (
              <div className={styles.movimientosFooter}>
                <button 
                  className={styles.verMasButton}
                  onClick={() => navigate('/farmacia/movimientos')}
                >
                  Ver {movimientos.length - 5} movimientos más →
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Modal para entrada/salida de stock */}
      <Modal isOpen={showModal} onClose={closeModal} title={`${tipoMovimiento === 'entrada' ? 'Entrada' : 'Salida'} de Stock`}>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label>Medicamento *</label>
            <select
              value={formData.medicamento_id}
              onChange={(e) => setFormData({...formData, medicamento_id: e.target.value})}
              required
            >
              <option value="">Seleccionar medicamento...</option>
              {stock.map(med => (
                <option key={med.id} value={med.id}>
                  {med.nombre} - Stock: {med.stock}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.formGroup}>
            <label>Cantidad *</label>
            <input
              type="number"
              value={formData.cantidad}
              onChange={(e) => setFormData({...formData, cantidad: parseInt(e.target.value)})}
              required
              min="1"
            />
          </div>

          <div className={styles.formGroup}>
            <label>Motivo *</label>
            <select
              value={formData.motivo}
              onChange={(e) => setFormData({...formData, motivo: e.target.value})}
              required
            >
              <option value="">Seleccionar motivo...</option>
              {tipoMovimiento === 'entrada' ? (
                <>
                  <option value="compra">Compra</option>
                  <option value="donacion">Donación</option>
                  <option value="devolucion">Devolución</option>
                  <option value="ajuste">Ajuste de inventario</option>
                </>
              ) : (
                <>
                  <option value="dispensacion">Dispensación</option>
                  <option value="vencimiento">Vencimiento</option>
                  <option value="perdida">Pérdida</option>
                  <option value="ajuste">Ajuste de inventario</option>
                </>
              )}
            </select>
          </div>

          <div className={styles.formGroup}>
            <label>Observaciones</label>
            <textarea
              value={formData.observaciones}
              onChange={(e) => setFormData({...formData, observaciones: e.target.value})}
              placeholder="Observaciones adicionales..."
              rows="3"
            />
          </div>

          <div className={styles.formActions}>
            <button type="button" onClick={closeModal} className={styles.cancelButton}>
              Cancelar
            </button>
            <button type="submit" className={styles.saveButton}>
              Registrar {tipoMovimiento === 'entrada' ? 'Entrada' : 'Salida'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ControlStockFarmacia; 
