import React, { useState, useEffect, useRef } from 'react';
import SidebarMedico from '../components/SidebarMedico';
import Modal from '../components/Modal';
import { useContextoTrabajo } from '../hooks/useContextoTrabajo';
import styles from './GenerarReceta.module.css';

const GenerarReceta = () => {
  const { getCapsId, isCapsMode, getCapsNombre } = useContextoTrabajo();
  const [pacientes, setPacientes] = useState([]);
  const [medicamentos, setMedicamentos] = useState([]);
  const [selectedPaciente, setSelectedPaciente] = useState(null);
  const [searchPaciente, setSearchPaciente] = useState('');
  const [searchMedicamento, setSearchMedicamento] = useState('');
  const [medicamentosFiltrados, setMedicamentosFiltrados] = useState([]);
  const [selectedMedicamentos, setSelectedMedicamentos] = useState([]);
  const [observaciones, setObservaciones] = useState('');
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [recetaGenerada, setRecetaGenerada] = useState(null);
  const searchTimeout = useRef(null);
  const medicamentoSearchTimeout = useRef(null);

  useEffect(() => {
    fetchMedicamentos();
    
    // Limpiar timeouts cuando el componente se desmonte
    return () => {
      if (searchTimeout.current) {
        clearTimeout(searchTimeout.current);
      }
      if (medicamentoSearchTimeout.current) {
        clearTimeout(medicamentoSearchTimeout.current);
      }
    };
  }, []);

  const fetchMedicamentos = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/medico/medicamentos`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setMedicamentos(data);
      }
    } catch (error) {
      console.error('Error al cargar medicamentos:', error);
    }
  };

  const buscarPacientes = async (searchTerm = searchPaciente) => {
    if (!searchTerm.trim()) {
      setPacientes([]);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/medico/pacientes?search=${searchTerm}`, {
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

  // Función para manejar cambios en el input de búsqueda de pacientes
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchPaciente(value);
    
    // Si hay un paciente seleccionado y el usuario está escribiendo, deseleccionarlo
    if (selectedPaciente && value !== `${selectedPaciente.nombre_completo} (DNI: ${selectedPaciente.dni})`) {
      setSelectedPaciente(null);
    }
    
    // Buscar automáticamente después de 300ms de inactividad
    clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      buscarPacientes(value);
    }, 300);
  };

  // Función para manejar cambios en el input de búsqueda de medicamentos
  const handleMedicamentoSearchChange = (e) => {
    const value = e.target.value;
    setSearchMedicamento(value);
    
    // Filtrar medicamentos automáticamente después de 200ms de inactividad
    clearTimeout(medicamentoSearchTimeout.current);
    medicamentoSearchTimeout.current = setTimeout(() => {
      if (value.trim()) {
        const filtrados = medicamentos.filter(med => 
          med.nombre.toLowerCase().includes(value.toLowerCase()) ||
          med.laboratorio.toLowerCase().includes(value.toLowerCase()) ||
          med.concentracion.toLowerCase().includes(value.toLowerCase())
        );
        setMedicamentosFiltrados(filtrados);
      } else {
        setMedicamentosFiltrados([]);
      }
    }, 200);
  };

  const selectPaciente = (paciente) => {
    setSelectedPaciente(paciente);
    setSearchPaciente(`${paciente.nombre_completo} (DNI: ${paciente.dni})`);
    setPacientes([]);
  };

  const addMedicamento = (medicamento = null) => {
    let medicamentoToAdd = medicamento;
    
    if (!medicamentoToAdd) {
      // Si no se pasa un medicamento, buscar en la lista filtrada
      medicamentoToAdd = medicamentosFiltrados.find(m => 
        m.nombre.toLowerCase().includes(searchMedicamento.toLowerCase())
      );
    }

    if (!medicamentoToAdd) {
      alert('Medicamento no encontrado');
      return;
    }

    if (selectedMedicamentos.find(m => m.medicamento_id === medicamentoToAdd.id)) {
      alert('Este medicamento ya está en la receta');
      return;
    }

    const nuevoMedicamento = {
      medicamento_id: medicamentoToAdd.id,
      nombre: medicamentoToAdd.nombre,
      laboratorio: medicamentoToAdd.laboratorio,
      concentracion: medicamentoToAdd.concentracion,
      cantidad: 1,
      dosis: '',
      instrucciones: '',
      stock_disponible: medicamentoToAdd.stock,
      precio: medicamentoToAdd.precio
    };

    setSelectedMedicamentos([...selectedMedicamentos, nuevoMedicamento]);
    setSearchMedicamento('');
    setMedicamentosFiltrados([]);
  };

  const removeMedicamento = (index) => {
    setSelectedMedicamentos(selectedMedicamentos.filter((_, i) => i !== index));
  };

  const updateMedicamento = (index, field, value) => {
    const updated = [...selectedMedicamentos];
    updated[index][field] = value;
    setSelectedMedicamentos(updated);
  };

  const generarReceta = async () => {
    console.log('🔍 Debug - Iniciando generación de receta');
    console.log('🔍 Debug - Paciente seleccionado:', selectedPaciente);
    console.log('🔍 Debug - Medicamentos seleccionados:', selectedMedicamentos);
    
    if (!selectedPaciente) {
      alert('Debes seleccionar un paciente');
      return;
    }

    if (selectedMedicamentos.length === 0) {
      alert('Debes agregar al menos un medicamento');
      return;
    }

    // Validar que todos los medicamentos tengan dosis
    const medicamentosSinDosis = selectedMedicamentos.filter(m => !m.dosis.trim());
    if (medicamentosSinDosis.length > 0) {
      alert('Todos los medicamentos deben tener dosis especificada');
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const requestBody = {
        paciente_id: selectedPaciente.id,
        observaciones: observaciones,
        caps_id: getCapsId(),
        medicamentos: selectedMedicamentos.map(m => ({
          medicamento_id: m.medicamento_id,
          cantidad: m.cantidad,
          dosis: m.dosis,
          instrucciones: m.instrucciones
        }))
      };
      
      console.log('🔍 Debug - Token:', token ? 'Presente' : 'Ausente');
      console.log('🔍 Debug - Request body:', requestBody);
      
      const response = await fetch(`${import.meta.env.VITE_API_URL}/medico/recetas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(requestBody)
      });

      console.log('🔍 Debug - Response status:', response.status);
      console.log('🔍 Debug - Response ok:', response.ok);
      
      if (response.ok) {
        const receta = await response.json();
        console.log('🔍 Debug - Receta generada:', receta);
        setRecetaGenerada(receta);
        setShowModal(true);
        console.log('🔍 Debug - Modal abierto:', true);
        
        // Limpiar formulario
        setSelectedPaciente(null);
        setSearchPaciente('');
        setSelectedMedicamentos([]);
        setObservaciones('');
      } else {
        const error = await response.json();
        console.log('🔍 Debug - Error response:', error);
        alert(`Error: ${error.message}`);
      }
    } catch (error) {
      console.error('Error al generar receta:', error);
      alert('Error al generar la receta');
    } finally {
      setLoading(false);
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

  return (
    <div className={styles.generarReceta}>
      <SidebarMedico />
      
      <main className={styles.mainGenerarReceta}>
        <div className={styles.recetaCard}>
          {/* Header */}
          <div className={styles.header}>
            <h1>💊 Generar Receta</h1>
            <p>Crear una nueva prescripción médica</p>
            {isCapsMode() && (
              <div className={styles.capsInfo}>
                🏘️ <strong>Modo CAPS:</strong> Receta para {getCapsNombre()}
              </div>
            )}
          </div>

          {/* Selección de Paciente */}
          <div className={styles.section}>
            <h2>👤 Seleccionar Paciente</h2>
            <div className={styles.pacienteSearch}>
              <input
                type="text"
                placeholder="Buscar paciente por nombre completo o DNI..."
                value={searchPaciente}
                onChange={handleSearchChange}
                onKeyUp={(e) => {
                  if (e.key === 'Enter') buscarPacientes();
                }}
                className={styles.searchInput}
              />
              <button onClick={buscarPacientes} className={styles.searchBtn}>
                🔍 Buscar
              </button>
            </div>
            
            {pacientes.length > 0 && (
              <div className={styles.pacientesList}>
                {pacientes.map((paciente) => (
                  <div
                    key={paciente.id}
                    className={styles.pacienteItem}
                    onClick={() => selectPaciente(paciente)}
                  >
                    <strong>{paciente.nombre_completo}</strong>
                    <span>DNI: {paciente.dni}</span>
                    <span>Tel: {paciente.telefono}</span>
                  </div>
                ))}
              </div>
            )}
            
            {selectedPaciente && (
              <div className={styles.selectedPaciente}>
                <h3>✅ Paciente Seleccionado:</h3>
                <p><strong>Nombre:</strong> {selectedPaciente.nombre_completo}</p>
                <p><strong>DNI:</strong> {selectedPaciente.dni}</p>
                <p><strong>Teléfono:</strong> {selectedPaciente.telefono}</p>
              </div>
            )}
          </div>

          {/* Selección de Medicamentos */}
          <div className={styles.section}>
            <h2>💊 Agregar Medicamentos</h2>
            <div className={styles.medicamentoSearch}>
              <input
                type="text"
                placeholder="Buscar medicamento..."
                value={searchMedicamento}
                onChange={handleMedicamentoSearchChange}
                onKeyUp={(e) => {
                  if (e.key === 'Enter') addMedicamento();
                }}
                className={styles.searchInput}
              />
              <button onClick={addMedicamento} className={styles.addBtn}>
                ➕ Agregar
              </button>
            </div>
            
            {medicamentosFiltrados.length > 0 && (
              <div className={styles.medicamentosFiltradosList}>
                {medicamentosFiltrados.map((medicamento) => (
                  <div
                    key={medicamento.id}
                    className={styles.medicamentoFiltradoItem}
                    onClick={() => addMedicamento(medicamento)}
                  >
                    <div className={styles.medicamentoFiltradoInfo}>
                      <strong>{medicamento.nombre}</strong>
                      <span>Laboratorio: {medicamento.laboratorio}</span>
                      <span>Concentración: {medicamento.concentracion}</span>
                      <span>Stock: {medicamento.stock} unidades</span>
                    </div>
                    <div className={styles.medicamentoFiltradoAdd}>
                      ➕
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {selectedMedicamentos.length > 0 && (
              <div className={styles.medicamentosList}>
                <h3>Medicamentos en la Receta:</h3>
                {selectedMedicamentos.map((med, index) => (
                  <div key={index} className={styles.medicamentoItem}>
                    <div className={styles.medicamentoInfo}>
                      <h4>{med.nombre}</h4>
                      <p><strong>Laboratorio:</strong> {med.laboratorio}</p>
                      <p><strong>Concentración:</strong> {med.concentracion}</p>
                      <p><strong>Stock:</strong> {med.stock_disponible} unidades</p>
                    </div>
                    
                    <div className={styles.medicamentoForm}>
                      <div className={styles.formRow}>
                        <label>Cantidad:</label>
                        <input
                          type="number"
                          min="1"
                          max={med.stock_disponible}
                          value={med.cantidad}
                          onChange={(e) => updateMedicamento(index, 'cantidad', parseInt(e.target.value))}
                          className={styles.numberInput}
                        />
                      </div>
                      
                      <div className={styles.formRow}>
                        <label>Dosis:</label>
                        <input
                          type="text"
                          placeholder="Ej: 1 comprimido cada 8 horas"
                          value={med.dosis}
                          onChange={(e) => updateMedicamento(index, 'dosis', e.target.value)}
                          className={styles.textInput}
                        />
                      </div>
                      
                      <div className={styles.formRow}>
                        <label>Instrucciones:</label>
                        <textarea
                          placeholder="Instrucciones específicas..."
                          value={med.instrucciones}
                          onChange={(e) => updateMedicamento(index, 'instrucciones', e.target.value)}
                          className={styles.textarea}
                          rows="2"
                        />
                      </div>
                    </div>
                    
                    <button
                      onClick={() => removeMedicamento(index)}
                      className={styles.removeBtn}
                    >
                      ❌ Eliminar
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Observaciones */}
          <div className={styles.section}>
            <h2>📝 Observaciones</h2>
            <textarea
              placeholder="Observaciones adicionales para la receta..."
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              className={styles.observacionesInput}
              rows="4"
            />
          </div>

          {/* Botón Generar */}
          <div className={styles.actions}>
            <button
              onClick={() => {
                console.log('🔍 Debug - Botón Generar Receta clickeado');
                console.log('🔍 Debug - Loading:', loading);
                console.log('🔍 Debug - SelectedPaciente:', selectedPaciente);
                console.log('🔍 Debug - SelectedMedicamentos:', selectedMedicamentos);
                generarReceta();
              }}
              disabled={loading || !selectedPaciente || selectedMedicamentos.length === 0}
              className={styles.generateBtn}
            >
              {loading ? '⏳ Generando...' : '💊 Generar Receta'}
            </button>
          </div>
        </div>
      </main>

      {/* Modal de Receta Generada */}
      {showModal && recetaGenerada && (
        <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
          <div className={styles.modalContent}>
            <h2>✅ Receta Generada Exitosamente</h2>
            
            <div className={styles.modalSection}>
              <h3>📋 Detalles de la Receta #{recetaGenerada.id}</h3>
                              <p><strong>Paciente:</strong> {recetaGenerada.paciente_nombre}</p>
              <p><strong>DNI:</strong> {recetaGenerada.paciente_dni}</p>
              <p><strong>Fecha:</strong> {formatDate(recetaGenerada.fecha_prescripcion)}</p>
              <p><strong>Estado:</strong> {recetaGenerada.estado}</p>
            </div>
            
            <div className={styles.modalSection}>
              <h3>💊 Medicamentos Prescritos</h3>
              {recetaGenerada.medicamentos?.map((med, index) => (
                <div key={index} className={styles.modalMedicamento}>
                  <h4>{med.medicamento_nombre}</h4>
                  <p><strong>Cantidad:</strong> {med.cantidad}</p>
                  <p><strong>Dosis:</strong> {med.dosis}</p>
                  {med.instrucciones && (
                    <p><strong>Instrucciones:</strong> {med.instrucciones}</p>
                  )}
                </div>
              ))}
            </div>
            
            {recetaGenerada.observaciones && (
              <div className={styles.modalSection}>
                <h3>📝 Observaciones</h3>
                <p>{recetaGenerada.observaciones}</p>
              </div>
            )}
            
            <div className={styles.modalActions}>
              <button
                onClick={() => setShowModal(false)}
                className={styles.modalCloseBtn}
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

export default GenerarReceta; 
