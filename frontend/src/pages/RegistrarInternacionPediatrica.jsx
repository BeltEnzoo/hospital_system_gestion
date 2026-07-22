import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import SidebarMaternidad from '../components/SidebarMaternidad';
import styles from './RegistrarParto.module.css';

const RegistrarInternacionPediatrica = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    paciente_id: '',
    cama_id: '',
    fecha_ingreso: new Date().toISOString().slice(0, 16),
    medico_id: '',
    profesional_id: '',
    motivo_internacion: '',
    diagnostico: '',
    observaciones: ''
  });

  const [pacientes, setPacientes] = useState([]);
  const [busquedaPaciente, setBusquedaPaciente] = useState('');
  const [pacienteSeleccionado, setPacienteSeleccionado] = useState(null);
  const [camas, setCamas] = useState([]);
  const [medicos, setMedicos] = useState([]);
  const [profesionales, setProfesionales] = useState([]);

  const searchInputRef = useRef(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    cargarDatos();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target) && 
          searchInputRef.current && !searchInputRef.current.contains(event.target)) {
        setPacientes([]);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const cargarDatos = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // Cargar camas disponibles
      const camasResponse = await fetch('/api/maternidad/camas/disponibles', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (camasResponse.ok) {
        const camasData = await camasResponse.json();
        setCamas(camasData.data || []);
      }

      // Cargar pediatras (misma lógica que en RegistrarParto)
      const especialidadesResponse = await fetch('/api/especialidades', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      let pediatriaId = null;
      if (especialidadesResponse.ok) {
        const especialidadesData = await especialidadesResponse.json();
        const pediatria = especialidadesData.find(esp => 
          esp.nombre.toLowerCase().includes('pediatr') || 
          esp.nombre.toLowerCase().includes('pediatra')
        );
        if (pediatria) {
          pediatriaId = pediatria.id;
        }
      }

      if (pediatriaId) {
        const profesionalesResponse = await fetch(`/api/profesionales?especialidad=${pediatriaId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (profesionalesResponse.ok) {
          const profesionalesData = await profesionalesResponse.json();
          
          const medicosResponse = await fetch('/api/usuarios-internos', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          
          if (medicosResponse.ok) {
            const medicosData = await medicosResponse.json();
            const medicosActivos = medicosData.filter(m => 
              m.estado === 'activo' && 
              (m.rol === 'medico' || m.rol === 'medico/a' || m.rol === 'médico' || m.rol === 'médico/a' || m.rol === 'medico_guardia')
            );
            
            const profesionalesConUsuario = profesionalesData.filter(p => p.usuario_interno_id);
            const profesionalesSinUsuario = profesionalesData.filter(p => !p.usuario_interno_id);
            
            const pediatrasIds = profesionalesConUsuario
              .map(p => p.usuario_interno_id)
              .filter(id => id !== null && id !== undefined);
            
            const pediatrasDirectos = medicosActivos.filter(m => pediatrasIds.includes(m.id));
            
            const pediatrasPorNombre = [];
            profesionalesSinUsuario.forEach(prof => {
              const nombreProf = prof.nombre.toLowerCase().trim();
              const partesNombreProf = nombreProf.split(/[\s,]+/).filter(p => p.length > 2);
              
              medicosActivos.forEach(medico => {
                const nombreMedico = medico.nombre_completo.toLowerCase().trim();
                const partesNombreMedico = nombreMedico.split(/[\s,]+/).filter(p => p.length > 2);
                
                const hayCoincidencia = partesNombreProf.some(parte => 
                  partesNombreMedico.some(parteMedico => 
                    parteMedico === parte || 
                    (parteMedico.length > 3 && parteMedico.includes(parte)) ||
                    (parte.length > 3 && parte.includes(parteMedico))
                  )
                );
                
                if (hayCoincidencia && !pediatrasPorNombre.find(p => p.id === medico.id)) {
                  pediatrasPorNombre.push(medico);
                }
              });
            });
            
            const todosPediatras = [...pediatrasDirectos, ...pediatrasPorNombre];
            const pediatrasUnicos = todosPediatras.filter((medico, index, self) => 
              index === self.findIndex(m => m.id === medico.id)
            );
            
            setMedicos(pediatrasUnicos);
            setProfesionales(profesionalesSinUsuario);
          }
        }
      }
    } catch (error) {
      console.error('Error al cargar datos:', error);
    }
  };

  const buscarPacientes = async (termino) => {
    if (termino.length < 3) {
      setPacientes([]);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/usuarios?search=${termino}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        // Filtrar solo pacientes
        const pacientesFiltrados = data.filter(p => p.rol === 'paciente' || !p.rol);
        setPacientes(pacientesFiltrados);
      }
    } catch (error) {
      console.error('Error al buscar pacientes:', error);
    }
  };

  const seleccionarPaciente = (paciente) => {
    setPacienteSeleccionado(paciente);
    setFormData(prev => ({ ...prev, paciente_id: paciente.id }));
    setBusquedaPaciente(paciente.nombre_completo);
    setPacientes([]);
  };

  const limpiarSeleccionPaciente = () => {
    setPacienteSeleccionado(null);
    setFormData(prev => ({ ...prev, paciente_id: '' }));
    setBusquedaPaciente('');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!formData.paciente_id || !formData.motivo_internacion) {
      setError('Faltan datos obligatorios: Paciente y Motivo de Internación');
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/maternidad/internaciones-pediatricas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSuccess(data.message);
        setFormData({
          paciente_id: '',
          cama_id: '',
          fecha_ingreso: new Date().toISOString().slice(0, 16),
          medico_id: '',
          profesional_id: '',
          motivo_internacion: '',
          diagnostico: '',
          observaciones: ''
        });
        setPacienteSeleccionado(null);
        setBusquedaPaciente('');
        
        // Recargar camas
        const camasResponse = await fetch('/api/maternidad/camas/disponibles', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (camasResponse.ok) {
          const camasData = await camasResponse.json();
          setCamas(camasData.data || []);
        }
        
        setTimeout(() => navigate('/maternidad/internaciones-pediatricas/activas'), 2000);
      } else {
        setError(data.message || 'Error al registrar internación');
      }
    } catch (err) {
      console.error('Error al registrar internación:', err);
      setError('Error al conectar con el servidor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex' }}>
      <SidebarMaternidad />
      <div className={styles.container}>
        <div className={styles.header}>
          <h1>🏥 Registrar Internación Pediátrica</h1>
          <p>Complete los datos para registrar una nueva internación pediátrica.</p>
        </div>

        {error && <div className={styles.alertError}>{error}</div>}
        {success && <div className={styles.alertSuccess}>{success}</div>}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="paciente_id">Paciente (Pediátrico)*:</label>
            <div className={styles.searchContainer}>
              <input
                type="text"
                id="paciente_id"
                className={styles.searchInput}
                placeholder="Buscar paciente por nombre o DNI"
                value={busquedaPaciente}
                onChange={(e) => {
                  setBusquedaPaciente(e.target.value);
                  buscarPacientes(e.target.value);
                }}
                ref={searchInputRef}
                required
              />
              {pacienteSeleccionado && (
                <button type="button" className={styles.btnLimpiar} onClick={limpiarSeleccionPaciente}>
                  X
                </button>
              )}
            </div>
            {pacientes.length > 0 && (
              <div className={styles.dropdown} ref={dropdownRef}>
                {pacientes.map(paciente => (
                  <div key={paciente.id} className={styles.dropdownItem} onClick={() => seleccionarPaciente(paciente)}>
                    {paciente.nombre_completo} (DNI: {paciente.dni})
                  </div>
                ))}
              </div>
            )}
            {pacienteSeleccionado && (
              <div className={styles.selectedInfo}>
                Paciente seleccionado: {pacienteSeleccionado.nombre_completo} (DNI: {pacienteSeleccionado.dni})
              </div>
            )}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="cama_id">Cama de Maternidad:</label>
            <select
              id="cama_id"
              name="cama_id"
              className={styles.select}
              value={formData.cama_id}
              onChange={handleChange}
            >
              <option value="">Seleccionar cama (opcional)</option>
              {camas.map(cama => (
                <option key={cama.id} value={cama.id}>
                  {cama.numero_cama} - {cama.nombre_cama}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="fecha_ingreso">Fecha y Hora de Ingreso*:</label>
            <input
              type="datetime-local"
              id="fecha_ingreso"
              name="fecha_ingreso"
              className={styles.input}
              value={formData.fecha_ingreso}
              onChange={handleChange}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="medico_id">Médico a Cargo (Pediatra):</label>
            <select
              name="medico_id"
              value={formData.profesional_id ? `prof_${formData.profesional_id}` : formData.medico_id}
              onChange={(e) => {
                const value = e.target.value;
                if (value.startsWith('prof_')) {
                  const profId = value.replace('prof_', '');
                  setFormData(prev => ({ 
                    ...prev, 
                    medico_id: '', 
                    profesional_id: profId 
                  }));
                } else {
                  setFormData(prev => ({ 
                    ...prev, 
                    medico_id: value, 
                    profesional_id: '' 
                  }));
                }
              }}
              className={styles.select}
            >
              <option value="">Seleccionar pediatra (opcional)</option>
              {medicos.map(medico => (
                <option key={medico.id} value={medico.id}>
                  {medico.nombre_completo}
                </option>
              ))}
              {profesionales.map(prof => (
                <option key={`prof_${prof.id}`} value={`prof_${prof.id}`}>
                  {prof.nombre} (Profesional)
                </option>
              ))}
            </select>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="motivo_internacion">Motivo de Internación*:</label>
            <textarea
              id="motivo_internacion"
              name="motivo_internacion"
              className={styles.textarea}
              value={formData.motivo_internacion}
              onChange={handleChange}
              rows="3"
              placeholder="Describa el motivo de la internación..."
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="diagnostico">Diagnóstico:</label>
            <textarea
              id="diagnostico"
              name="diagnostico"
              className={styles.textarea}
              value={formData.diagnostico}
              onChange={handleChange}
              rows="3"
              placeholder="Diagnóstico médico..."
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="observaciones">Observaciones:</label>
            <textarea
              id="observaciones"
              name="observaciones"
              className={styles.textarea}
              value={formData.observaciones}
              onChange={handleChange}
              rows="3"
              placeholder="Observaciones adicionales..."
            />
          </div>

          <div className={styles.formActions}>
            <button type="button" className={styles.btnCancelar} onClick={() => navigate('/maternidad/internaciones-pediatricas')}>
              Cancelar
            </button>
            <button type="submit" className={styles.btnGuardar} disabled={loading}>
              {loading ? 'Guardando...' : 'Guardar Internación'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegistrarInternacionPediatrica;

