import React, { useState, useEffect } from 'react';
import SidebarAdmin from '../components/SidebarAdmin';
import styles from './GestionTurnos.module.css';
import DatePicker, { registerLocale } from 'react-datepicker';
import { es } from 'date-fns/locale';
import 'react-datepicker/dist/react-datepicker.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const diasSemana = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

const CargarTurnoPaciente = () => {
  const [step, setStep] = useState(1);
  const [busqueda, setBusqueda] = useState('');
  const [paciente, setPaciente] = useState(null);
  const [noExiste, setNoExiste] = useState(false);
  const [form, setForm] = useState({
    nombre_completo: '', dni: '', sexo: '', fecha_nacimiento: '', direccion: '', obra_social: '', telefono: '', email: '', usuario: '', contrasena: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [especialidades, setEspecialidades] = useState([]);
  const [profesionales, setProfesionales] = useState([]);
  const [dias, setDias] = useState([]);
  const [horarios, setHorarios] = useState([]);
  const [selectedEspecialidad, setSelectedEspecialidad] = useState('');
  const [selectedProfesional, setSelectedProfesional] = useState('');
  const [selectedDia, setSelectedDia] = useState(null);
  const [selectedDiaObj, setSelectedDiaObj] = useState(null);
  const [selectedHorario, setSelectedHorario] = useState('');
  const [success, setSuccess] = useState(false);

  // Paso 1: Buscar paciente
  const buscarPaciente = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/usuarios/buscar?query=${encodeURIComponent(busqueda)}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data) {
        setPaciente(data);
        setNoExiste(false);
        setStep(2);
      } else {
        setNoExiste(true);
        setPaciente(null);
      }
    } catch {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  // Paso 2: Alta de paciente si no existe
  const handleFormChange = e => setForm({ ...form, [e.target.name]: e.target.value });
  const registrarPaciente = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/usuarios/registrar-interno`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ ...form, estado: 'aprobado' })
      });
      const data = await res.json();
      if (res.ok) {
        setPaciente(data.usuario);
        setStep(2);
        setNoExiste(false);
      } else {
        setError(data.error || 'Error al registrar paciente');
      }
    } catch {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  // Cargar especialidades al seleccionar paciente
  useEffect(() => {
    if (paciente) {
      setStep(2);
      setSelectedEspecialidad('');
      setSelectedProfesional('');
      setSelectedDia('');
      setSelectedDiaObj(null);
      setSelectedHorario('');
      setSuccess(false);
      setLoading(true);
      fetch(`${API}/especialidades`)
        .then(res => res.json())
        .then(data => {
          setEspecialidades(data);
          setLoading(false);
        })
        .catch(() => {
          setError('Error al cargar especialidades');
          setLoading(false);
        });
    }
  }, [paciente]);

  // Cargar profesionales
  useEffect(() => {
    if (selectedEspecialidad) {
      setLoading(true);
      fetch(`${API}/profesionales?especialidad=${selectedEspecialidad}`)
        .then(res => res.json())
        .then(data => {
          setProfesionales(data);
          setLoading(false);
        })
        .catch(() => {
          setError('Error al cargar profesionales');
          setLoading(false);
        });
    }
  }, [selectedEspecialidad]);

  // Cargar días de atención
  useEffect(() => {
    if (selectedProfesional) {
      setLoading(true);
      fetch(`${API}/dias?profesional=${selectedProfesional}`)
        .then(res => res.json())
        .then(data => {
          setDias(data);
          setLoading(false);
        })
        .catch(() => {
          setError('Error al cargar días');
          setLoading(false);
        });
    }
  }, [selectedProfesional]);

  // Cargar horarios
  useEffect(() => {
    if (selectedProfesional && selectedDiaObj) {
      setLoading(true);
      const diaSemana = selectedDiaObj.dia_semana;
      fetch(`${API}/horarios?profesional=${selectedProfesional}&dia=${diaSemana}`)
        .then(res => res.json())
        .then(data => {
          setHorarios(data);
          setLoading(false);
        })
        .catch(() => {
          setError('Error al cargar horarios');
          setLoading(false);
        });
    }
  }, [selectedProfesional, selectedDiaObj]);

  function diasHabilitados() {
    return dias
      .filter(d => d.profesional_id == selectedProfesional)
      .map(d => diasSemana.indexOf(d.dia_semana));
  }

  // Función para formatear la fecha en local (YYYY-MM-DD)
  function formatDateLocal(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  const handleAsignarTurno = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/turnos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          profesional_id: selectedProfesional,
          especialidad_id: selectedEspecialidad,
          dia: selectedDia ? formatDateLocal(selectedDia) : '',
          hora: selectedHorario,
          paciente_id: paciente.id // importante: backend debe aceptar este campo si es admin
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSuccess(true);
      } else {
        setError(data.message || 'Error al asignar el turno');
      }
    } catch (err) {
      setError('Error de conexión con el servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <SidebarAdmin />
      <main className={styles.main}>
        <div className={styles.card}>
          <h2 className={styles.title}>Cargar turno a paciente</h2>
          {step === 1 && (
            <form onSubmit={buscarPaciente} className={styles.filtros}>
              <div className={styles.filtroItem}>
                <label className={styles.filtroLabel}>DNI, usuario o email</label>
                <input className={styles.input} value={busqueda} onChange={e => setBusqueda(e.target.value)} required placeholder="Buscar paciente..." />
              </div>
              <button type="submit" className={styles.btnFiltrar} disabled={loading}>Buscar</button>
            </form>
          )}
          {noExiste && (
            <div style={{ margin: '24px 0' }}>
              <p className={styles.mensaje}>No se encontró el paciente. Complete los datos para registrarlo:</p>
              <form onSubmit={registrarPaciente} style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 16 }}>
                <input className={styles.input} name="nombre_completo" placeholder="Nombre completo" value={form.nombre_completo} onChange={handleFormChange} required />
                <input className={styles.input} name="dni" placeholder="DNI" value={form.dni} onChange={handleFormChange} required />
                <input className={styles.input} name="sexo" placeholder="Sexo" value={form.sexo} onChange={handleFormChange} required />
                <input className={styles.input} name="fecha_nacimiento" type="date" placeholder="Fecha de nacimiento" value={form.fecha_nacimiento} onChange={handleFormChange} required />
                <input className={styles.input} name="direccion" placeholder="Dirección" value={form.direccion} onChange={handleFormChange} required />
                <input className={styles.input} name="obra_social" placeholder="Obra social" value={form.obra_social} onChange={handleFormChange} />
                <input className={styles.input} name="telefono" placeholder="Teléfono" value={form.telefono} onChange={handleFormChange} />
                <input className={styles.input} name="email" placeholder="Email" value={form.email} onChange={handleFormChange} required />
                <input className={styles.input} name="usuario" placeholder="Usuario" value={form.usuario} onChange={handleFormChange} required />
                <input className={styles.input} name="contrasena" placeholder="Contraseña" type="password" value={form.contrasena} onChange={handleFormChange} required />
                <button type="submit" className={styles.btnFiltrar} disabled={loading}>Registrar paciente</button>
              </form>
              {error && <p className={styles.error}>{error}</p>}
            </div>
          )}
          {/* Paso 2: Selección de turno para paciente existente o recién creado */}
          {paciente && (
            <div style={{ marginTop: 32 }}>
              <p className={styles.mensaje}>Paciente seleccionado: <b>{paciente.nombre_completo}</b> (DNI: {paciente.dni})</p>
              {success ? (
                <div style={{ textAlign: 'center', marginTop: 32 }}>
                  <h3 className={styles.title} style={{ color: '#22c55e' }}>¡Turno asignado con éxito!</h3>
                  <button className={styles.btnFiltrar} onClick={() => window.location.reload()}>Asignar otro turno</button>
                </div>
              ) : (
                <form onSubmit={handleAsignarTurno} style={{ marginTop: 24 }}>
                  <div className={styles.filtroItem}>
                    <label className={styles.filtroLabel}>Especialidad</label>
                    <select className={styles.select} value={selectedEspecialidad} onChange={e => setSelectedEspecialidad(e.target.value)} required>
                      <option value="">Selecciona una especialidad</option>
                      {especialidades.map(e => (
                        <option key={e.id} value={e.id}>{e.nombre}</option>
                      ))}
                    </select>
                  </div>
                  <div className={styles.filtroItem}>
                    <label className={styles.filtroLabel}>Profesional</label>
                    <select className={styles.select} value={selectedProfesional} onChange={e => setSelectedProfesional(e.target.value)} required>
                      <option value="">Selecciona un profesional</option>
                      {profesionales.map(p => (
                        <option key={p.id} value={p.id}>{p.nombre}</option>
                      ))}
                    </select>
                  </div>
                  <div className={styles.filtroItem}>
                    <label className={styles.filtroLabel}>Fecha</label>
                    <DatePicker
                      selected={selectedDia}
                      onChange={date => {
                        if (date) {
                          setSelectedDia(date);
                          setSelectedDiaObj({
                            dia_semana: diasSemana[date.getDay()],
                            fecha: formatDateLocal(date)
                          });
                        } else {
                          setSelectedDia(null);
                          setSelectedDiaObj(null);
                        }
                      }}
                      locale="es"
                      dateFormat="yyyy-MM-dd"
                      minDate={new Date()}
                      filterDate={date => diasHabilitados().includes(date.getDay())}
                      placeholderText="Selecciona una fecha"
                      className={styles.input}
                    />
                  </div>
                  <div className={styles.filtroItem}>
                    <label className={styles.filtroLabel}>Horario</label>
                    <select className={styles.select} value={selectedHorario} onChange={e => setSelectedHorario(e.target.value)} required>
                      <option value="">Selecciona un horario</option>
                      {horarios.map(h => (
                        <option key={h.id} value={h.hora}>{h.hora}</option>
                      ))}
                    </select>
                  </div>
                  <button type="submit" className={styles.btnFiltrar} disabled={loading || !selectedEspecialidad || !selectedProfesional || !selectedDia || !selectedHorario}>Asignar turno</button>
                  {error && <p className={styles.error}>{error}</p>}
                </form>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default CargarTurnoPaciente; 
