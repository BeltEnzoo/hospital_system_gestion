import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './SolicitarTurno.module.css';
import DatePicker, { registerLocale } from 'react-datepicker';
import { es } from 'date-fns/locale';
import 'react-datepicker/dist/react-datepicker.css';
registerLocale('es', es);

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const diasSemana = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

const SolicitarTurno = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [especialidades, setEspecialidades] = useState([]);
  const [profesionales, setProfesionales] = useState([]);
  const [dias, setDias] = useState([]);
  const [horarios, setHorarios] = useState([]);

  const [selectedEspecialidad, setSelectedEspecialidad] = useState('');
  const [selectedProfesional, setSelectedProfesional] = useState('');
  const [selectedDia, setSelectedDia] = useState(null);
  const [selectedDiaObj, setSelectedDiaObj] = useState(null);
  const [selectedHorario, setSelectedHorario] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Paso 1: Cargar especialidades
  useEffect(() => {
    if (step === 1) {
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
  }, [step]);

  // Paso 2: Cargar profesionales
  useEffect(() => {
    if (step === 2 && selectedEspecialidad) {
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
  }, [step, selectedEspecialidad]);

  // Paso 3: Cargar días de atención
  useEffect(() => {
    if (step === 3 && selectedProfesional) {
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
  }, [step, selectedProfesional]);

  // Paso 4: Cargar horarios
  useEffect(() => {
    if (step === 4 && selectedProfesional && selectedDiaObj) {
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
  }, [step, selectedProfesional, selectedDiaObj]);

  // Devuelve un array de índices de días habilitados (0=Domingo, 1=Lunes, ...)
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

  // Función para formatear la fecha en español
  function formatFechaEspanol(fechaStr) {
    const meses = [
      'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
      'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
    ];
    const dias = [
      'domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'
    ];
    const fecha = new Date(fechaStr);
    const diaSemana = dias[fecha.getDay()];
    const dia = fecha.getDate();
    const mes = meses[fecha.getMonth()];
    const anio = fecha.getFullYear();
    return `${diaSemana} ${dia} de ${mes} de ${anio}`;
  }

  const handleSubmit = async (e) => {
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
          hora: selectedHorario
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSuccess(true);
      } else {
        // Mejorar mensaje de penalización si corresponde
        if (data.penalizado_hasta) {
          setError(`No puede solicitar turnos hasta el ${formatFechaEspanol(data.penalizado_hasta)}. Motivo: ${data.motivo_penalizacion || 'Penalización por ausencias consecutivas.'}`);
        } else if (data.message && data.message.includes('No puede solicitar turnos hasta el')) {
          // Buscar fecha en formato YYYY-MM-DD o YYYY-MM-DDTHH:MM:SS
          const match = data.message.match(/hasta el (\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2})?)/);
          let fechaPenal = match ? match[1] : null;
          if (fechaPenal && fechaPenal.includes('T')) {
            fechaPenal = fechaPenal.split('T')[0];
          }
          const motivo = data.message.split('Motivo:')[1]?.trim() || '';
          setError(`No puede solicitar turnos hasta el ${fechaPenal ? formatFechaEspanol(fechaPenal) : ''}. Motivo: ${motivo}`);
        } else {
          setError(data.message || 'Error al guardar el turno');
        }
      }
    } catch (err) {
      setError('Error de conexión con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setSelectedEspecialidad('');
    setSelectedProfesional('');
    setSelectedDia(null);
    setSelectedDiaObj(null);
    setSelectedHorario('');
    setSuccess(false);
    setError('');
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.stepIndicator}>
          Paso {step} de 4
        </div>
        <h2 className={styles.title}>Solicitar Nuevo Turno</h2>
        {error && <div className={styles.errorMsg}>{error}</div>}
        {success ? (
          <div style={{ textAlign: 'center' }}>
            <h3 className={styles.successMsg}>¡Turno solicitado con éxito!</h3>
            <button className={styles.btn} onClick={() => navigate('/dashboard')} style={{ marginTop: 16 }}>Volver al Dashboard</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {step === 1 && (
              <div>
                <label>Especialidad:</label>
                <select value={selectedEspecialidad} onChange={e => setSelectedEspecialidad(e.target.value)} required>
                  <option value="">Selecciona una especialidad</option>
                  {especialidades.map(e => (
                    <option key={e.id} value={e.id}>{e.nombre}</option>
                  ))}
                </select>
                <div className={styles.btnRow} style={{ justifyContent: 'flex-end' }}>
                  <button type="button" className={styles.btn} disabled={!selectedEspecialidad} onClick={() => setStep(2)}>Siguiente</button>
                </div>
              </div>
            )}
            {step === 2 && (
              <div>
                <label>Profesional:</label>
                <select value={selectedProfesional} onChange={e => setSelectedProfesional(e.target.value)} required>
                  <option value="">Selecciona un profesional</option>
                  {profesionales.map(p => (
                    <option key={p.id} value={p.id}>{p.nombre}</option>
                  ))}
                </select>
                <div className={styles.btnRow}>
                  <button type="button" className={`${styles.btn} ${styles.btnSecondary}`} onClick={() => setStep(1)}>Atrás</button>
                  <button type="button" className={styles.btn} disabled={!selectedProfesional} onClick={() => setStep(3)}>Siguiente</button>
                </div>
              </div>
            )}
            {step === 3 && (
              <div>
                <label>Fecha:</label>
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
                  className={styles.inputDate}
                />
                <div style={{ fontSize: '0.95em', color: '#666', marginBottom: 8 }}>
                  Días de atención: {dias.filter(d => d.profesional_id == selectedProfesional).map(d => d.dia_semana).join(', ')}
                </div>
                <div className={styles.btnRow}>
                  <button type="button" className={`${styles.btn} ${styles.btnSecondary}`} onClick={() => setStep(2)}>Atrás</button>
                  <button type="button" className={styles.btn} disabled={!selectedDia} onClick={() => setStep(4)}>Siguiente</button>
                </div>
              </div>
            )}
            {step === 4 && (
              <div>
                <label>Horario:</label>
                <select value={selectedHorario} onChange={e => setSelectedHorario(e.target.value)} required>
                  <option value="">Selecciona un horario</option>
                  {horarios.map(h => (
                    <option key={h.id} value={h.hora}>{h.hora}</option>
                  ))}
                </select>
                {horarios.length === 0 && !loading && (
                  <div style={{ color: '#ef4444', marginTop: 8, textAlign: 'center' }}>
                    No hay horarios disponibles para este día.
                  </div>
                )}
                <div className={styles.btnRow}>
                  <button type="button" className={`${styles.btn} ${styles.btnSecondary}`} onClick={() => setStep(3)}>Atrás</button>
                  <button type="button" className={styles.btn} disabled={!selectedHorario} onClick={() => setStep(5)}>Siguiente</button>
                </div>
              </div>
            )}
            {step === 5 && selectedDiaObj && (
              <div className='info-turno'>
                <h4 style={{ marginBottom: 16 }}>Confirmar Turno</h4>
                <p><b>Especialidad:</b> {especialidades.find(e => e.id == selectedEspecialidad)?.nombre}</p>
                <p><b>Profesional:</b> {profesionales.find(p => p.id == selectedProfesional)?.nombre}</p>
                <p><b>Fecha:</b> {selectedDiaObj.fecha} ({selectedDiaObj.dia_semana})</p>
                <p><b>Horario:</b> {selectedHorario}</p>
                <div className={styles.btnRow}>
                  <button type="button" className={`${styles.btn} ${styles.btnSecondary}`} onClick={() => setStep(4)}>Atrás</button>
                  <button type="submit" className={styles.btn}>Confirmar Turno</button>
                </div>
              </div>
            )}
            {loading && <div style={{ marginTop: 16, textAlign: 'center' }}>Cargando...</div>}
          </form>
        )}
        {!success && (
          <div style={{ marginTop: 24, textAlign: 'center' }}>
            <button type="button" className={`${styles.btn} ${styles.btnSecondary}`} onClick={() => navigate('/dashboard')}>Cancelar</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SolicitarTurno; 
