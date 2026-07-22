import React, { useState, useEffect } from 'react';
import SidebarFarmacia from '../components/SidebarFarmacia';
import Modal from '../components/Modal';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Button, LoadingSpinner } from '../components/ui';
import styles from './GestionMedicamentos.module.css';

const GestionMedicamentos = () => {
  const [medicamentos, setMedicamentos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingMedicamento, setEditingMedicamento] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLaboratorio, setFilterLaboratorio] = useState('');

  const [formData, setFormData] = useState({
    nombre: '',
    laboratorio: '',
    concentracion: '',
    forma_farmaceutica: '',
    stock: 0,
    stock_minimo: 0,
    precio: 0,
    requiere_receta: false,
    descripcion: ''
  });

  useEffect(() => {
    fetchMedicamentos();
  }, []);

  const fetchMedicamentos = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/farmacia/medicamentos`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setMedicamentos(data);
      } else {
        console.error('Error al cargar medicamentos');
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token');
      const url = editingMedicamento 
        ? `${import.meta.env.VITE_API_URL}/farmacia/medicamentos/${editingMedicamento.id}`
        : `${import.meta.env.VITE_API_URL}/farmacia/medicamentos`;
      
      const method = editingMedicamento ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        setShowModal(false);
        setEditingMedicamento(null);
        resetForm();
        fetchMedicamentos();
      } else {
        console.error('Error al guardar medicamento');
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleEdit = (medicamento) => {
    setEditingMedicamento(medicamento);
    setFormData({
      nombre: medicamento.nombre,
      laboratorio: medicamento.laboratorio,
      concentracion: medicamento.concentracion || '',
      forma_farmaceutica: medicamento.forma_farmaceutica || '',
      stock: medicamento.stock,
      stock_minimo: medicamento.stock_minimo,
      precio: medicamento.precio,
      requiere_receta: medicamento.requiere_receta || false,
      descripcion: medicamento.descripcion || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este medicamento?')) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${import.meta.env.VITE_API_URL}/farmacia/medicamentos/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          fetchMedicamentos();
        } else {
          console.error('Error al eliminar medicamento');
        }
      } catch (error) {
        console.error('Error:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      laboratorio: '',
      concentracion: '',
      forma_farmaceutica: '',
      stock: 0,
      stock_minimo: 0,
      precio: 0,
      requiere_receta: false,
      descripcion: ''
    });
  };

  const openModal = () => {
    setEditingMedicamento(null);
    resetForm();
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingMedicamento(null);
    resetForm();
  };

  const filteredMedicamentos = medicamentos.filter(medicamento => {
    const matchesSearch = medicamento.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         medicamento.laboratorio.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLaboratorio = !filterLaboratorio || medicamento.laboratorio === filterLaboratorio;
    return matchesSearch && matchesLaboratorio;
  });

  const laboratorios = [...new Set(medicamentos.map(m => m.laboratorio))];

  if (loading) {
    return (
      <AppShell sidebar={<SidebarFarmacia />}>
        <div className={layout.container}>
          <LoadingSpinner message="Cargando medicamentos..." />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell sidebar={<SidebarFarmacia />}>
      <div className={layout.container}>
        <PageHeader
          title="Gestión de medicamentos"
          subtitle="Alta, edición y consulta del catálogo farmacéutico"
          actions={<Button onClick={openModal}>➕ Agregar medicamento</Button>}
        />

        <div className={styles.pageBody}>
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
                value={filterLaboratorio}
                onChange={(e) => setFilterLaboratorio(e.target.value)}
                className={styles.filterSelect}
              >
                <option value="">Todos los laboratorios</option>
                {laboratorios.map(lab => (
                  <option key={lab} value={lab}>{lab}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Tabla de medicamentos */}
          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Laboratorio</th>
                  <th>Stock</th>
                  <th>Stock Mínimo</th>
                  <th>Precio</th>
                  <th>Requiere Receta</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredMedicamentos.map(medicamento => (
                  <tr key={medicamento.id}>
                    <td>
                      <div className={styles.medicamentoInfo}>
                        <strong>{medicamento.nombre}</strong>
                        {medicamento.concentracion && (
                          <span className={styles.concentracion}>{medicamento.concentracion}</span>
                        )}
                      </div>
                    </td>
                    <td>{medicamento.laboratorio}</td>
                    <td>
                      <span className={`${styles.stock} ${medicamento.stock <= medicamento.stock_minimo ? styles.stockBajo : ''}`}>
                        {medicamento.stock}
                      </span>
                    </td>
                    <td>{medicamento.stock_minimo}</td>
                    <td>${medicamento.precio}</td>
                    <td>
                      <span className={`${styles.badge} ${medicamento.requiere_receta ? styles.receta : styles.sinReceta}`}>
                        {medicamento.requiere_receta ? 'Sí' : 'No'}
                      </span>
                    </td>
                    <td>
                      <div className={styles.actions}>
                        <button
                          onClick={() => handleEdit(medicamento)}
                          className={styles.actionButton}
                          title="Editar"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => handleDelete(medicamento.id)}
                          className={`${styles.actionButton} ${styles.deleteButton}`}
                          title="Eliminar"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {filteredMedicamentos.length === 0 && (
              <div className={styles.emptyState}>
                <p>No se encontraron medicamentos</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal para agregar/editar medicamento */}
      <Modal isOpen={showModal} onClose={closeModal} title={editingMedicamento ? 'Editar Medicamento' : 'Agregar Medicamento'}>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label>Nombre del Medicamento *</label>
              <input
                type="text"
                value={formData.nombre}
                onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                required
                placeholder="Ej: Paracetamol"
              />
            </div>
            
            <div className={styles.formGroup}>
              <label>Laboratorio *</label>
              <input
                type="text"
                value={formData.laboratorio}
                onChange={(e) => setFormData({...formData, laboratorio: e.target.value})}
                required
                placeholder="Ej: Bayer"
              />
            </div>
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label>Concentración</label>
              <input
                type="text"
                value={formData.concentracion}
                onChange={(e) => setFormData({...formData, concentracion: e.target.value})}
                placeholder="Ej: 500mg"
              />
            </div>
            
            <div className={styles.formGroup}>
              <label>Forma Farmacéutica</label>
              <select
                value={formData.forma_farmaceutica}
                onChange={(e) => setFormData({...formData, forma_farmaceutica: e.target.value})}
              >
                <option value="">Seleccionar...</option>
                <option value="comprimido">Comprimido</option>
                <option value="jarabe">Jarabe</option>
                <option value="inyeccion">Inyección</option>
                <option value="crema">Crema</option>
                <option value="aerosol">Aerosol</option>
                <option value="capsula">Cápsula</option>
              </select>
            </div>
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label>Stock Actual *</label>
              <input
                type="number"
                value={formData.stock}
                onChange={(e) => setFormData({...formData, stock: parseInt(e.target.value)})}
                required
                min="0"
              />
            </div>
            
            <div className={styles.formGroup}>
              <label>Stock Mínimo *</label>
              <input
                type="number"
                value={formData.stock_minimo}
                onChange={(e) => setFormData({...formData, stock_minimo: parseInt(e.target.value)})}
                required
                min="0"
              />
            </div>
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label>Precio *</label>
              <input
                type="number"
                step="0.01"
                value={formData.precio}
                onChange={(e) => setFormData({...formData, precio: parseFloat(e.target.value)})}
                required
                min="0"
              />
            </div>
            
            <div className={styles.formGroup}>
              <label>Requiere Receta</label>
              <div className={styles.checkboxContainer}>
                <input
                  type="checkbox"
                  checked={formData.requiere_receta}
                  onChange={(e) => setFormData({...formData, requiere_receta: e.target.checked})}
                />
                <span>Sí</span>
              </div>
            </div>
          </div>

          <div className={styles.formGroup}>
            <label>Descripción</label>
            <textarea
              value={formData.descripcion}
              onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
              placeholder="Descripción adicional del medicamento..."
              rows="3"
            />
          </div>

          <div className={styles.formActions}>
            <button type="button" onClick={closeModal} className={styles.cancelButton}>
              Cancelar
            </button>
            <button type="submit" className={styles.saveButton}>
              {editingMedicamento ? 'Actualizar' : 'Guardar'}
            </button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
};

export default GestionMedicamentos; 
