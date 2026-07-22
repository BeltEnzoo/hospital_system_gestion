import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import SidebarEnfermeriaGuardia from '../components/SidebarEnfermeriaGuardia';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Card, Button, LoadingSpinner } from '../components/ui';
import eStyles from '../styles/enfermeriaGuardiaPages.module.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const GestionSignosVitales = () => {
  const { pacienteId } = useParams();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formulario, setFormulario] = useState({
    paciente_id: '',
    ingreso_guardia_id: '',
    presion_sistolica: '',
    presion_diastolica: '',
    temperatura: '',
    saturacion_o2: '',
    observaciones: '',
  });
  const [pacienteSeleccionado, setPacienteSeleccionado] = useState(null);
  const [validaciones, setValidaciones] = useState({});

  const cargarPacientesPendientes = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/enfermeria-guardia/pacientes-pendientes`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        const lista = data.pacientes || [];
        if (pacienteId) {
          const paciente = lista.find((p) => p.usuario_id === parseInt(pacienteId, 10));
          if (paciente) {
            seleccionarPaciente(paciente);
          }
        }
      } else {
        setError('Error al cargar pacientes pendientes');
      }
    } catch {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  }, [pacienteId]);

  useEffect(() => {
    cargarPacientesPendientes();
  }, [cargarPacientesPendientes]);

  const seleccionarPaciente = (paciente) => {
    setPacienteSeleccionado(paciente);
    setFormulario((prev) => ({
      ...prev,
      paciente_id: paciente.usuario_id,
      ingreso_guardia_id: paciente.ingreso_id,
    }));
    setValidaciones({});
    setError('');
  };

  const validarCampo = (nombre, valor) => {
    const nuevas = { ...validaciones };
    const v = parseFloat(valor);

    switch (nombre) {
      case 'presion_sistolica':
        if (v < 70 || v > 200) nuevas[nombre] = 'Entre 70 y 200 mmHg';
        else delete nuevas[nombre];
        break;
      case 'presion_diastolica':
        if (v < 40 || v > 120) nuevas[nombre] = 'Entre 40 y 120 mmHg';
        else if (parseInt(formulario.presion_sistolica, 10) <= v) {
          nuevas[nombre] = 'Debe ser menor que la sistólica';
        } else delete nuevas[nombre];
        break;
      case 'temperatura':
        if (v < 35 || v > 42) nuevas[nombre] = 'Entre 35°C y 42°C';
        else delete nuevas[nombre];
        break;
      case 'saturacion_o2':
        if (v < 70 || v > 100) nuevas[nombre] = 'Entre 70% y 100%';
        else delete nuevas[nombre];
        break;
      default:
        break;
    }
    setValidaciones(nuevas);
    return nuevas;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormulario((prev) => ({ ...prev, [name]: value }));
    if (value) validarCampo(name, value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!pacienteSeleccionado || !formulario.ingreso_guardia_id) {
      setError('Seleccioná un paciente desde el dashboard (Registrar signos).');
      return;
    }

    const errs = {};
    ['presion_sistolica', 'presion_diastolica', 'temperatura', 'saturacion_o2'].forEach(
      (campo) => {
        const r = validarCampo(campo, formulario[campo]);
        if (r[campo]) errs[campo] = r[campo];
      }
    );
    if (Object.keys(errs).length) {
      setValidaciones(errs);
      setError('Corregí los valores del formulario.');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/enfermeria-guardia/signos-vitales`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          paciente_id: formulario.paciente_id,
          presion_sistolica: parseFloat(formulario.presion_sistolica),
          presion_diastolica: parseFloat(formulario.presion_diastolica),
          temperatura: parseFloat(formulario.temperatura),
          saturacion_o2: parseInt(formulario.saturacion_o2, 10),
          observaciones: formulario.observaciones,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess(data.message || 'Signos vitales registrados.');
        setFormulario({
          paciente_id: '',
          ingreso_guardia_id: '',
          presion_sistolica: '',
          presion_diastolica: '',
          temperatura: '',
          saturacion_o2: '',
          observaciones: '',
        });
        setPacienteSeleccionado(null);
        setValidaciones({});
      } else {
        setError(data.message || 'Error al registrar signos vitales.');
      }
    } catch {
      setError('Error de conexión con el servidor.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell sidebar={<SidebarEnfermeriaGuardia />}>
      <div className={layout.container}>
        <PageHeader
          title="Signos vitales"
          subtitle="Registro inicial del paciente en guardia. Al guardar, el ingreso pasa a «en atención»."
          actions={
            <Button type="button" variant="secondary" onClick={cargarPacientesPendientes}>
              Actualizar
            </Button>
          }
        />

        {error && <p className={layout.errorMessage}>{error}</p>}
        {success && <p className={layout.successMessage}>{success}</p>}

        {loading ? (
          <LoadingSpinner message="Cargando..." />
        ) : (
          <Card
            title="Registrar signos vitales"
            description="Elegí al paciente desde el dashboard con «Registrar signos»"
            actions={
              pacienteSeleccionado ? (
                <Button type="button" variant="ghost" size="sm" onClick={() => setPacienteSeleccionado(null)}>
                  Cambiar paciente
                </Button>
              ) : null
            }
          >
            {!pacienteSeleccionado ? (
              <p className={layout.subtitle}>
                No hay paciente seleccionado. Andá al dashboard y usá «Registrar signos» en la fila del
                paciente.
              </p>
            ) : (
              <>
                <div className={eStyles.pacienteBox}>
                  <h3>Paciente seleccionado</h3>
                  <p>
                    <strong>Nombre:</strong> {pacienteSeleccionado.nombre_completo}
                  </p>
                  <p>
                    <strong>DNI:</strong> {pacienteSeleccionado.dni}
                  </p>
                  {pacienteSeleccionado.edad != null && (
                    <p>
                      <strong>Edad:</strong> {pacienteSeleccionado.edad} años
                    </p>
                  )}
                  <p>
                    <strong>Motivo:</strong> {pacienteSeleccionado.motivo_consulta}
                  </p>
                </div>

                <form onSubmit={handleSubmit}>
                  <div className={layout.filtrosGrid}>
                    <div className={layout.formGroup}>
                      <label htmlFor="presion_sistolica">
                        Presión sistólica (mmHg) *
                      </label>
                      <input
                        id="presion_sistolica"
                        type="number"
                        name="presion_sistolica"
                        className={`${layout.formInput} ${validaciones.presion_sistolica ? eStyles.inputError : ''}`}
                        value={formulario.presion_sistolica}
                        onChange={handleChange}
                        required
                      />
                      {validaciones.presion_sistolica && (
                        <span className={eStyles.fieldError}>{validaciones.presion_sistolica}</span>
                      )}
                    </div>
                    <div className={layout.formGroup}>
                      <label htmlFor="presion_diastolica">
                        Presión diastólica (mmHg) *
                      </label>
                      <input
                        id="presion_diastolica"
                        type="number"
                        name="presion_diastolica"
                        className={`${layout.formInput} ${validaciones.presion_diastolica ? eStyles.inputError : ''}`}
                        value={formulario.presion_diastolica}
                        onChange={handleChange}
                        required
                      />
                      {validaciones.presion_diastolica && (
                        <span className={eStyles.fieldError}>{validaciones.presion_diastolica}</span>
                      )}
                    </div>
                    <div className={layout.formGroup}>
                      <label htmlFor="temperatura">
                        Temperatura (°C) *
                      </label>
                      <input
                        id="temperatura"
                        type="number"
                        step="0.1"
                        name="temperatura"
                        className={`${layout.formInput} ${validaciones.temperatura ? eStyles.inputError : ''}`}
                        value={formulario.temperatura}
                        onChange={handleChange}
                        required
                      />
                      {validaciones.temperatura && (
                        <span className={eStyles.fieldError}>{validaciones.temperatura}</span>
                      )}
                    </div>
                    <div className={layout.formGroup}>
                      <label htmlFor="saturacion_o2">
                        Saturación O₂ (%) *
                      </label>
                      <input
                        id="saturacion_o2"
                        type="number"
                        name="saturacion_o2"
                        className={`${layout.formInput} ${validaciones.saturacion_o2 ? eStyles.inputError : ''}`}
                        value={formulario.saturacion_o2}
                        onChange={handleChange}
                        required
                      />
                      {validaciones.saturacion_o2 && (
                        <span className={eStyles.fieldError}>{validaciones.saturacion_o2}</span>
                      )}
                    </div>
                  </div>

                  <div className={layout.formGroup}>
                    <label htmlFor="observaciones">Observaciones</label>
                    <textarea
                      id="observaciones"
                      name="observaciones"
                      className={layout.formTextarea}
                      rows={3}
                      value={formulario.observaciones}
                      onChange={handleChange}
                      placeholder="Opcional"
                    />
                  </div>

                  <div className={layout.formActions}>
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={
                        submitting ||
                        Object.keys(validaciones).length > 0 ||
                        !pacienteSeleccionado
                      }
                    >
                      {submitting ? 'Registrando...' : 'Registrar signos vitales'}
                    </Button>
                  </div>
                </form>
              </>
            )}
          </Card>
        )}
      </div>
    </AppShell>
  );
};

export default GestionSignosVitales;
