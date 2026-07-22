import React, { useState, useEffect } from 'react';
import SidebarMedicoUTI from '../components/SidebarMedicoUTI';
import styles from './FormularioIngresoUTI.module.css';

const FormularioIngresoUTI = () => {
  const [formData, setFormData] = useState({
    // Datos del paciente
    pacienteId: '', // ID del paciente seleccionado
    nombre: '',
    apellido: '',
    dni: '',
    fechaNacimiento: '',
    sexo: '',
    telefono: '',
    direccion: '',
    contactoEmergencia: '',
    telefonoEmergencia: '',
    
    // Datos médicos
    diagnostico: '',
    diagnosticoSecundario: '',
    motivoIngreso: '',
    antecedentes: '',
    alergias: '',
    medicamentosActuales: '',
    
    // Datos de ingreso
    cama: '',
    medicoResponsable: '',
    procedencia: '',
    fechaIngreso: new Date().toISOString().slice(0, 16),
    prioridad: 'media',
    
    // Signos vitales iniciales
    presionSistolica: '',
    presionDiastolica: '',
    frecuenciaCardiaca: '',
    temperatura: '',
    saturacionOxigeno: '',
    frecuenciaRespiratoria: '',
    peso: '',
    talla: '',
    
    // Indicaciones iniciales
    indicaciones: [],
    nuevaIndicacion: {
      medicamento: '',
      dosis: '',
      frecuencia: '',
      via: '',
      observaciones: ''
    }
  });

  const [camas, setCamas] = useState([]);
  const [medicos, setMedicos] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [pacienteSeleccionado, setPacienteSeleccionado] = useState(null);
  const [busquedaPaciente, setBusquedaPaciente] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(''); // 'confirmar', 'exito', 'error'
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState(null);
  

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setLoadingData(true);
        const token = localStorage.getItem('token');
        
        // Solo cargar médicos UTI
        const medicosResponse = await fetch(`${import.meta.env.VITE_API_URL}/ingreso-uti/medicos-uti`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const medicosData = await medicosResponse.json();
        
        if (medicosData.success) {
          setMedicos(medicosData.data);
        }
      } catch (error) {
        console.error('Error al cargar datos:', error);
        
        // Solo datos de respaldo para médicos
        const medicosSimulados = [
          { id: 1, nombre: 'Dr. Carlos Ruiz', especialidad: 'Medicina Crítica' },
          { id: 2, nombre: 'Dra. Ana Martínez', especialidad: 'Cardiología' },
          { id: 3, nombre: 'Dr. Miguel Torres', especialidad: 'Medicina Interna' },
          { id: 4, nombre: 'Dra. Laura González', especialidad: 'Neumología' }
        ];

        setMedicos(medicosSimulados);
      } finally {
        setLoadingData(false);
      }
    };

    cargarDatos();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Validación especial para el campo de cama
    if (name === 'cama') {
      // Solo permitir números del 1 al 4
      if (value === '' || (value >= '1' && value <= '4')) {
        setFormData(prev => ({
          ...prev,
          [name]: value
        }));
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  // Función para buscar pacientes
  const buscarPacientes = async (termino) => {
    if (termino.length < 3) {
      setPacientes([]);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch(`${import.meta.env.VITE_API_URL}/usuarios/buscar?termino=${termino}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      
      if (data.success) {
        setPacientes(data.data);
      }
    } catch (error) {
      console.error('Error al buscar pacientes:', error);
    }
  };

  // Función para seleccionar paciente
  const seleccionarPaciente = (paciente) => {
    console.log('🔍 DEBUG: Datos del paciente seleccionado:', paciente);
    
    // Convertir fecha de ISO a formato YYYY-MM-DD para el input
    let fechaFormateada = '';
    if (paciente.fecha_nacimiento) {
      const fecha = new Date(paciente.fecha_nacimiento);
      fechaFormateada = fecha.toISOString().split('T')[0]; // YYYY-MM-DD
    }
    
    setPacienteSeleccionado(paciente);
    setFormData(prev => ({
      ...prev,
      pacienteId: paciente.id,
      nombre: paciente.nombre.split(' ')[0] || '',
      apellido: paciente.nombre.split(' ').slice(1).join(' ') || '',
      dni: paciente.dni,
      fechaNacimiento: fechaFormateada,
      sexo: paciente.sexo,
      telefono: paciente.telefono || '',
      direccion: paciente.direccion || ''
    }));
    setBusquedaPaciente(paciente.nombre);
    setPacientes([]);
  };

  // Función para limpiar selección
  const limpiarSeleccion = () => {
    setPacienteSeleccionado(null);
    setBusquedaPaciente('');
    setFormData(prev => ({
      ...prev,
      pacienteId: '',
      nombre: '',
      apellido: '',
      dni: '',
      fechaNacimiento: '',
      sexo: '',
      telefono: '',
      direccion: ''
    }));
  };

  const handleNuevaIndicacionChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      nuevaIndicacion: {
        ...prev.nuevaIndicacion,
        [name]: value
      }
    }));
  };

  const handleAgregarIndicacion = () => {
    if (formData.nuevaIndicacion.medicamento && formData.nuevaIndicacion.dosis) {
      setFormData(prev => ({
        ...prev,
        indicaciones: [...prev.indicaciones, { ...prev.nuevaIndicacion, id: Date.now() }],
        nuevaIndicacion: {
          medicamento: '',
          dosis: '',
          frecuencia: '',
          via: '',
          observaciones: ''
        }
      }));
    }
  };

  const handleEliminarIndicacion = (id) => {
    setFormData(prev => ({
      ...prev,
      indicaciones: prev.indicaciones.filter(ind => ind.id !== id)
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setModalType('confirmar');
    setShowModal(true);
  };

  const handleConfirmarIngreso = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      const response = await fetch(`${import.meta.env.VITE_API_URL}/ingreso-uti/crear`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      // Verificar si la respuesta es JSON válido
      const contentType = response.headers.get('content-type');
      let data;
      
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        // Si no es JSON, leer como texto
        const text = await response.text();
        console.error('Respuesta del servidor (no JSON):', text);
        throw new Error(`Error del servidor: ${response.status} - ${text}`);
      }

      if (data.success) {
        setModalType('exito');
        setShowModal(true);
        // onIngresoExitoso(); // Comentado temporalmente
      } else {
        setError(data.message || 'Error al ingresar al paciente');
        setModalType('error');
        setShowModal(true);
      }
    } catch (error) {
      console.error('Error al enviar datos:', error);
      setError(error.message || 'Error de conexión');
      setModalType('error');
      setShowModal(true);
    } finally {
      setLoading(false);
    }
  };

  const handleCerrarModal = () => {
    setShowModal(false);
    setModalType('');
    
    if (modalType === 'exito') {
      // Limpiar formulario
      setFormData({
        nombre: '',
        apellido: '',
        dni: '',
        fechaNacimiento: '',
        sexo: '',
        telefono: '',
        direccion: '',
        contactoEmergencia: '',
        telefonoEmergencia: '',
        diagnostico: '',
        diagnosticoSecundario: '',
        motivoIngreso: '',
        antecedentes: '',
        alergias: '',
        medicamentosActuales: '',
        cama: '',
        medicoResponsable: '',
        procedencia: '',
        fechaIngreso: new Date().toISOString().slice(0, 16),
        prioridad: 'media',
        presionSistolica: '',
        presionDiastolica: '',
        frecuenciaCardiaca: '',
        temperatura: '',
        saturacionOxigeno: '',
        frecuenciaRespiratoria: '',
        peso: '',
        talla: '',
        indicaciones: [],
        nuevaIndicacion: {
          medicamento: '',
          dosis: '',
          frecuencia: '',
          via: '',
          observaciones: ''
        }
      });
    }
  };

  // Ya no necesitamos filtrar camas porque ahora es un input manual

  return (
    <div className={styles.pageContainer}>
      <SidebarMedicoUTI />
      <main className={styles.mainContent}>
        <div className={styles.container}>
          {/* Header */}
          <div className={styles.header}>
            <div className={styles.titleSection}>
              <h1 className={styles.title}>➕ Ingreso de Paciente UTI</h1>
              <p className={styles.subtitle}>Formulario completo para ingresar nuevos pacientes a Terapia Intensiva</p>
            </div>
            <div className={styles.statusIndicator}>
              <div className={styles.statusDot}></div>
              <span>Sistema Activo</span>
            </div>
          </div>

          {loadingData ? (
            <div className={styles.loadingContainer}>
              <div className={styles.loadingSpinner}></div>
              <p>Cargando datos del sistema...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className={styles.formContainer}>
            {/* Búsqueda de Paciente */}
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>🔍 Buscar Paciente</h2>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Buscar por DNI o Nombre *</label>
                   <div className={styles.searchContainer}>
                  <input
                    type="text"
                    value={busquedaPaciente}
                    onChange={(e) => {
                      setBusquedaPaciente(e.target.value);
                      buscarPacientes(e.target.value);
                    }}
                    placeholder="Ingrese DNI o nombre del paciente..."
                    className={styles.formInput}
                    required
                  />
                  {pacienteSeleccionado && (
                    <button
                      type="button"
                      onClick={limpiarSeleccion}
                      className={styles.clearButton}
                    >
                      ✕
                    </button>
                  )}
                  
                  {/* Lista de pacientes encontrados */}
                  {pacientes.length > 0 && (
                    <div className={styles.pacientesList}>
                     {pacientes.map(paciente => (
                       <div 
                         key={paciente.id} 
                         className={styles.pacienteItem}
                         onClick={() => seleccionarPaciente(paciente)}
                       >
                         <div className={styles.pacienteInfo}>
                           <strong>{paciente.nombre}</strong>
                           <span>DNI: {paciente.dni}</span>
                         </div>
                       </div>
                     ))}
                    </div>
                  )}
                </div>
                
                {pacienteSeleccionado && (
                  <div className={styles.pacienteSeleccionado}>
                    <strong>✅ Paciente seleccionado:</strong> {pacienteSeleccionado.nombre} (DNI: {pacienteSeleccionado.dni})
                  </div>
                )}
              </div>
            </div>

            {/* Datos del Paciente */}
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>👤 Datos del Paciente</h2>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>Nombre *</label>
                  <input
                    type="text"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleInputChange}
                    className={styles.formInput}
                    required
                    disabled={pacienteSeleccionado}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Apellido *</label>
                  <input
                    type="text"
                    name="apellido"
                    value={formData.apellido}
                    onChange={handleInputChange}
                    className={styles.formInput}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>DNI *</label>
                  <input
                    type="text"
                    name="dni"
                    value={formData.dni}
                    onChange={handleInputChange}
                    className={styles.formInput}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Fecha de Nacimiento *</label>
                  <input
                    type="date"
                    name="fechaNacimiento"
                    value={formData.fechaNacimiento}
                    onChange={handleInputChange}
                    className={styles.formInput}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Sexo *</label>
                  <select
                    name="sexo"
                    value={formData.sexo}
                    onChange={handleInputChange}
                    className={styles.formSelect}
                    required
                  >
                    <option value="">Seleccionar...</option>
                    <option value="masculino">Masculino</option>
                    <option value="femenino">Femenino</option>
                    <option value="otro">Otro</option>
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label>Teléfono</label>
                  <input
                    type="tel"
                    name="telefono"
                    value={formData.telefono}
                    onChange={handleInputChange}
                    className={styles.formInput}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Dirección</label>
                  <input
                    type="text"
                    name="direccion"
                    value={formData.direccion}
                    onChange={handleInputChange}
                    className={styles.formInput}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Contacto de Emergencia</label>
                  <input
                    type="text"
                    name="contactoEmergencia"
                    value={formData.contactoEmergencia}
                    onChange={handleInputChange}
                    className={styles.formInput}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Teléfono de Emergencia</label>
                  <input
                    type="tel"
                    name="telefonoEmergencia"
                    value={formData.telefonoEmergencia}
                    onChange={handleInputChange}
                    className={styles.formInput}
                  />
                </div>
              </div>
            </div>

            {/* Datos Médicos */}
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>🏥 Datos Médicos</h2>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>Diagnóstico Principal *</label>
                  <input
                    type="text"
                    name="diagnostico"
                    value={formData.diagnostico}
                    onChange={handleInputChange}
                    className={styles.formInput}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Diagnóstico Secundario</label>
                  <input
                    type="text"
                    name="diagnosticoSecundario"
                    value={formData.diagnosticoSecundario}
                    onChange={handleInputChange}
                    className={styles.formInput}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Motivo de Ingreso *</label>
                  <textarea
                    name="motivoIngreso"
                    value={formData.motivoIngreso}
                    onChange={handleInputChange}
                    className={styles.formTextarea}
                    rows="3"
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Antecedentes Médicos</label>
                  <textarea
                    name="antecedentes"
                    value={formData.antecedentes}
                    onChange={handleInputChange}
                    className={styles.formTextarea}
                    rows="3"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Alergias</label>
                  <input
                    type="text"
                    name="alergias"
                    value={formData.alergias}
                    onChange={handleInputChange}
                    className={styles.formInput}
                    placeholder="Ninguna conocida"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Medicamentos Actuales</label>
                  <textarea
                    name="medicamentosActuales"
                    value={formData.medicamentosActuales}
                    onChange={handleInputChange}
                    className={styles.formTextarea}
                    rows="2"
                  />
                </div>
              </div>
            </div>

            {/* Datos de Ingreso */}
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>🛏️ Datos de Ingreso</h2>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>
                      🛏️ Cama Asignada *
                    </label>
                    <input
                      type="text"
                      name="cama"
                      value={formData.cama}
                      onChange={handleInputChange}
                      placeholder="Ej: 1, 2, 3, 4"
                      className={styles.formInput}
                      required
                    />
                    <small className={styles.formHelp}>
                      Ingrese el número de cama (1-4)
                    </small>
                  </div>
                <div className={styles.formGroup}>
                  <label>Médico Responsable *</label>
                  <select
                    name="medicoResponsable"
                    value={formData.medicoResponsable}
                    onChange={handleInputChange}
                    className={styles.formSelect}
                    required
                  >
                    <option value="">Seleccionar médico...</option>
                    {medicos.map(medico => (
                      <option key={medico.id} value={medico.nombre}>
                        {medico.nombre} - {medico.especialidad}
                      </option>
                    ))}
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label>Procedencia</label>
                  <select
                    name="procedencia"
                    value={formData.procedencia}
                    onChange={handleInputChange}
                    className={styles.formSelect}
                  >
                    <option value="">Seleccionar...</option>
                    <option value="emergencia">Emergencia</option>
                    <option value="consulta_externa">Consulta Externa</option>
                    <option value="internacion_general">Internación General</option>
                    <option value="quirofano">Quirófano</option>
                    <option value="otro_hospital">Otro Hospital</option>
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label>Fecha y Hora de Ingreso *</label>
                  <input
                    type="datetime-local"
                    name="fechaIngreso"
                    value={formData.fechaIngreso}
                    onChange={handleInputChange}
                    className={styles.formInput}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Prioridad *</label>
                  <select
                    name="prioridad"
                    value={formData.prioridad}
                    onChange={handleInputChange}
                    className={styles.formSelect}
                    required
                  >
                    <option value="baja">Baja</option>
                    <option value="media">Media</option>
                    <option value="alta">Alta</option>
                    <option value="critica">Crítica</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Signos Vitales Iniciales */}
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>💓 Signos Vitales Iniciales</h2>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>Presión Sistólica (mmHg)</label>
                  <input
                    type="number"
                    name="presionSistolica"
                    value={formData.presionSistolica}
                    onChange={handleInputChange}
                    className={styles.formInput}
                    min="60"
                    max="250"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Presión Diastólica (mmHg)</label>
                  <input
                    type="number"
                    name="presionDiastolica"
                    value={formData.presionDiastolica}
                    onChange={handleInputChange}
                    className={styles.formInput}
                    min="40"
                    max="150"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Frecuencia Cardíaca (bpm)</label>
                  <input
                    type="number"
                    name="frecuenciaCardiaca"
                    value={formData.frecuenciaCardiaca}
                    onChange={handleInputChange}
                    className={styles.formInput}
                    min="30"
                    max="200"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Temperatura (°C)</label>
                  <input
                    type="number"
                    name="temperatura"
                    value={formData.temperatura}
                    onChange={handleInputChange}
                    className={styles.formInput}
                    min="30"
                    max="45"
                    step="0.1"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Saturación de Oxígeno (%)</label>
                  <input
                    type="number"
                    name="saturacionOxigeno"
                    value={formData.saturacionOxigeno}
                    onChange={handleInputChange}
                    className={styles.formInput}
                    min="50"
                    max="100"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Frecuencia Respiratoria (rpm)</label>
                  <input
                    type="number"
                    name="frecuenciaRespiratoria"
                    value={formData.frecuenciaRespiratoria}
                    onChange={handleInputChange}
                    className={styles.formInput}
                    min="5"
                    max="50"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Peso (kg)</label>
                  <input
                    type="number"
                    name="peso"
                    value={formData.peso}
                    onChange={handleInputChange}
                    className={styles.formInput}
                    min="1"
                    max="300"
                    step="0.1"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Talla (cm)</label>
                  <input
                    type="number"
                    name="talla"
                    value={formData.talla}
                    onChange={handleInputChange}
                    className={styles.formInput}
                    min="30"
                    max="250"
                  />
                </div>
              </div>
            </div>

            {/* Indicaciones Iniciales */}
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>💉 Indicaciones Iniciales</h2>
              
              {/* Formulario para nueva indicación */}
              <div className={styles.nuevaIndicacion}>
                <h3>Agregar Indicación</h3>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label>Medicamento</label>
                    <input
                      type="text"
                      name="medicamento"
                      value={formData.nuevaIndicacion.medicamento}
                      onChange={handleNuevaIndicacionChange}
                      className={styles.formInput}
                      placeholder="Nombre del medicamento..."
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Dosis</label>
                    <input
                      type="text"
                      name="dosis"
                      value={formData.nuevaIndicacion.dosis}
                      onChange={handleNuevaIndicacionChange}
                      className={styles.formInput}
                      placeholder="Ej: 5mg, 0.1mcg/kg/min..."
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Frecuencia</label>
                    <input
                      type="text"
                      name="frecuencia"
                      value={formData.nuevaIndicacion.frecuencia}
                      onChange={handleNuevaIndicacionChange}
                      className={styles.formInput}
                      placeholder="Ej: Cada 8 horas, Continuo..."
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Vía</label>
                    <select
                      name="via"
                      value={formData.nuevaIndicacion.via}
                      onChange={handleNuevaIndicacionChange}
                      className={styles.formSelect}
                    >
                      <option value="">Seleccionar...</option>
                      <option value="EV">Endovenosa</option>
                      <option value="IM">Intramuscular</option>
                      <option value="SC">Subcutánea</option>
                      <option value="VO">Vía oral</option>
                      <option value="OT">Otra</option>
                    </select>
                  </div>
                  <div className={styles.formGroup}>
                    <label>Observaciones</label>
                    <input
                      type="text"
                      name="observaciones"
                      value={formData.nuevaIndicacion.observaciones}
                      onChange={handleNuevaIndicacionChange}
                      className={styles.formInput}
                      placeholder="Observaciones adicionales..."
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <button
                      type="button"
                      onClick={handleAgregarIndicacion}
                      className={styles.agregarButton}
                    >
                      ➕ Agregar Indicación
                    </button>
                  </div>
                </div>
              </div>

              {/* Lista de indicaciones agregadas */}
              {formData.indicaciones.length > 0 && (
                <div className={styles.indicacionesLista}>
                  <h3>Indicaciones Agregadas</h3>
                  <div className={styles.indicacionesGrid}>
                    {formData.indicaciones.map(indicacion => (
                      <div key={indicacion.id} className={styles.indicacionItem}>
                        <div className={styles.indicacionInfo}>
                          <strong>{indicacion.medicamento}</strong>
                          <p>{indicacion.dosis} - {indicacion.frecuencia}</p>
                          <p>Vía: {indicacion.via}</p>
                          {indicacion.observaciones && (
                            <p><em>{indicacion.observaciones}</em></p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleEliminarIndicacion(indicacion.id)}
                          className={styles.eliminarButton}
                        >
                          ❌
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Botones de Acción */}
            <div className={styles.actionsSection}>
              <button type="button" className={styles.cancelButton}>
                Cancelar
              </button>
              <button type="submit" className={styles.submitButton}>
                🏥 Ingresar Paciente a UTI
              </button>
            </div>
          </form>
          )}

          {/* Modal de Confirmación */}
          {showModal && (
            <div className={styles.modalOverlay} onClick={handleCerrarModal}>
              <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                {modalType === 'confirmar' && (
                  <>
                    <div className={styles.modalHeader}>
                      <h2>Confirmar Ingreso</h2>
                      <button className={styles.closeButton} onClick={handleCerrarModal}>×</button>
                    </div>
                    <div className={styles.modalBody}>
                      <p>¿Está seguro de que desea ingresar a <strong>{formData.nombre} {formData.apellido}</strong> a la Cama #{formData.cama}?</p>
                      <div className={styles.confirmacionInfo}>
                        <p><strong>Diagnóstico:</strong> {formData.diagnostico}</p>
                        <p><strong>Médico:</strong> {formData.medicoResponsable}</p>
                        <p><strong>Prioridad:</strong> {formData.prioridad}</p>
                      </div>
                    </div>
                    <div className={styles.modalFooter}>
                      <button className={styles.cancelButton} onClick={handleCerrarModal}>
                        Cancelar
                      </button>
                      <button 
                        className={styles.confirmButton} 
                        onClick={handleConfirmarIngreso}
                        disabled={loading}
                      >
                        {loading ? '⏳ Procesando...' : 'Confirmar Ingreso'}
                      </button>
                    </div>
                  </>
                )}

                {modalType === 'exito' && (
                  <>
                    <div className={styles.modalHeader}>
                      <h2>✅ Ingreso Exitoso</h2>
                    </div>
                    <div className={styles.modalBody}>
                      <div className={styles.exitoContent}>
                        <div className={styles.exitoIcon}>🎉</div>
                        <p>El paciente <strong>{formData.nombre} {formData.apellido}</strong> ha sido ingresado exitosamente a la UTI.</p>
                        <div className={styles.exitoInfo}>
                          <p><strong>Cama Asignada:</strong> #{formData.cama}</p>
                          <p><strong>Médico Responsable:</strong> {formData.medicoResponsable}</p>
                          <p><strong>Fecha de Ingreso:</strong> {new Date(formData.fechaIngreso).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                    <div className={styles.modalFooter}>
                      <button className={styles.closeButton} onClick={handleCerrarModal}>
                        Cerrar
                      </button>
                    </div>
                  </>
                )}

                {modalType === 'error' && (
                  <>
                    <div className={styles.modalHeader}>
                      <h2>❌ Error en el Ingreso</h2>
                    </div>
                    <div className={styles.modalBody}>
                      <div className={styles.errorContent}>
                        <div className={styles.errorIcon}>⚠️</div>
                        <p>Hubo un error al ingresar al paciente. Por favor, verifica los datos e intenta nuevamente.</p>
                        <div className={styles.errorInfo}>
                          <p>Si el problema persiste, contacta al administrador del sistema.</p>
                        </div>
                      </div>
                    </div>
                    <div className={styles.modalFooter}>
                      <button className={styles.closeButton} onClick={handleCerrarModal}>
                        Cerrar
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default FormularioIngresoUTI;

