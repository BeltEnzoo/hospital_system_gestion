import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SidebarMaternidad from '../components/SidebarMaternidad';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Button } from '../components/ui';
import mat from '../styles/maternidadPages.module.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const RegistrarParto = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    madre_id: '',
    cama_id: '',
    fecha_hora_parto: new Date().toISOString().slice(0, 16),
    tipo_parto: '',
    medico_id: '',
    profesional_id: '',
    complicaciones: '',
    observaciones: '',
  });

  const [madres, setMadres] = useState([]);
  const [busquedaMadre, setBusquedaMadre] = useState('');
  const [madreSeleccionada, setMadreSeleccionada] = useState(null);
  const [camas, setCamas] = useState([]);
  const [medicos, setMedicos] = useState([]);
  const [profesionales, setProfesionales] = useState([]);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const token = localStorage.getItem('token');

      const camasResponse = await fetch(`${API}/maternidad/camas/disponibles`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (camasResponse.ok) {
        const camasData = await camasResponse.json();
        setCamas(camasData.data || []);
      }

      const especialidadesResponse = await fetch('/api/especialidades', {
        headers: { Authorization: `Bearer ${token}` },
      });

      let pediatriaId = null;
      if (especialidadesResponse.ok) {
        const especialidadesData = await especialidadesResponse.json();
        const pediatria = especialidadesData.find(
          (esp) =>
            esp.nombre.toLowerCase().includes('pediatr') ||
            esp.nombre.toLowerCase().includes('pediatra')
        );
        if (pediatria) {
          pediatriaId = pediatria.id;
        }
      }

      if (pediatriaId) {
        const profesionalesResponse = await fetch(`/api/profesionales?especialidad=${pediatriaId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (profesionalesResponse.ok) {
          const profesionalesData = await profesionalesResponse.json();

          const medicosResponse = await fetch('/api/usuarios-internos', {
            headers: { Authorization: `Bearer ${token}` },
          });

          if (medicosResponse.ok) {
            const medicosData = await medicosResponse.json();
            const medicosActivos = medicosData.filter(
              (m) =>
                m.estado === 'activo' &&
                (m.rol === 'medico' ||
                  m.rol === 'medico/a' ||
                  m.rol === 'médico' ||
                  m.rol === 'médico/a' ||
                  m.rol === 'medico_guardia')
            );

            const profesionalesConUsuario = profesionalesData.filter((p) => p.usuario_interno_id);
            const profesionalesSinUsuario = profesionalesData.filter((p) => !p.usuario_interno_id);

            const pediatrasIds = profesionalesConUsuario
              .map((p) => p.usuario_interno_id)
              .filter((id) => id !== null && id !== undefined);

            const pediatrasDirectos = medicosActivos.filter((m) => pediatrasIds.includes(m.id));

            const pediatrasPorNombre = [];
            profesionalesSinUsuario.forEach((prof) => {
              const nombreProf = prof.nombre.toLowerCase().trim();
              const partesNombreProf = nombreProf.split(/[\s,]+/).filter((p) => p.length > 2);

              medicosActivos.forEach((medico) => {
                const nombreMedico = medico.nombre_completo.toLowerCase().trim();
                const partesNombreMedico = nombreMedico.split(/[\s,]+/).filter((p) => p.length > 2);

                const hayCoincidencia = partesNombreProf.some((parte) =>
                  partesNombreMedico.some(
                    (parteMedico) =>
                      parteMedico === parte ||
                      (parteMedico.length > 3 && parteMedico.includes(parte)) ||
                      (parte.length > 3 && parte.includes(parteMedico))
                  )
                );

                if (hayCoincidencia && !pediatrasPorNombre.find((p) => p.id === medico.id)) {
                  pediatrasPorNombre.push(medico);
                }
              });
            });

            const todosPediatras = [...pediatrasDirectos, ...pediatrasPorNombre];
            const pediatrasUnicos = todosPediatras.filter(
              (medico, index, self) => index === self.findIndex((m) => m.id === medico.id)
            );

            setMedicos(pediatrasUnicos);
            setProfesionales(profesionalesSinUsuario);
          }
        } else {
          const medicosResponse = await fetch('/api/usuarios-internos', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (medicosResponse.ok) {
            const medicosData = await medicosResponse.json();
            const medicosActivos = medicosData.filter(
              (m) =>
                m.estado === 'activo' &&
                (m.rol === 'medico' ||
                  m.rol === 'medico/a' ||
                  m.rol === 'médico' ||
                  m.rol === 'médico/a')
            );
            setMedicos(medicosActivos);
          }
        }
      } else {
        const medicosResponse = await fetch('/api/usuarios-internos', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (medicosResponse.ok) {
          const medicosData = await medicosResponse.json();
          const medicosActivos = medicosData.filter(
            (m) =>
              m.estado === 'activo' &&
              (m.rol === 'medico' ||
                m.rol === 'medico/a' ||
                m.rol === 'médico' ||
                m.rol === 'médico/a')
          );
          setMedicos(medicosActivos);
        }
      }
    } catch (err) {
      console.error('Error al cargar datos:', err);
    }
  };

  const buscarMadres = async (termino) => {
    if (termino.length < 3) {
      setMadres([]);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/usuarios?search=${termino}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        const pacientes = data.filter((p) => p.rol === 'paciente' || !p.rol);
        setMadres(pacientes);
      }
    } catch (err) {
      console.error('Error al buscar madres:', err);
    }
  };

  const seleccionarMadre = (madre) => {
    setMadreSeleccionada(madre);
    setFormData((prev) => ({ ...prev, madre_id: madre.id }));
    setBusquedaMadre(madre.nombre_completo);
    setMadres([]);
  };

  const limpiarSeleccionMadre = () => {
    setMadreSeleccionada(null);
    setFormData((prev) => ({ ...prev, madre_id: '' }));
    setBusquedaMadre('');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!formData.madre_id || !formData.fecha_hora_parto || !formData.tipo_parto) {
      setError('Faltan datos obligatorios: Madre, Fecha/Hora del Parto y Tipo de Parto');
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/maternidad/partos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSuccess('Parto registrado exitosamente');
        setFormData({
          madre_id: '',
          cama_id: '',
          fecha_hora_parto: new Date().toISOString().slice(0, 16),
          tipo_parto: '',
          medico_id: '',
          profesional_id: '',
          complicaciones: '',
          observaciones: '',
        });
        setMadreSeleccionada(null);
        setBusquedaMadre('');

        setTimeout(() => {
          navigate('/maternidad/partos-activos');
        }, 2000);
      } else {
        setError(data.message || 'Error al registrar parto');
      }
    } catch (err) {
      console.error('Error al registrar parto:', err);
      setError('Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell sidebar={<SidebarMaternidad />}>
      <div className={layout.container}>
        <PageHeader
          title="Registrar parto"
          subtitle="Registra un nuevo parto en el sistema"
        />

        {error && <p className={layout.errorMessage}>{error}</p>}
        {success && <p className={layout.successMessage}>{success}</p>}

        <form onSubmit={handleSubmit} className={mat.formCard}>
          <div className={layout.formGroup}>
            <label>Madre (Paciente) *</label>
            <div className={mat.searchContainer}>
              <input
                type="text"
                placeholder="Buscar por nombre o DNI..."
                value={busquedaMadre}
                onChange={(e) => {
                  setBusquedaMadre(e.target.value);
                  buscarMadres(e.target.value);
                }}
                className={layout.filterInput}
              />
              {madreSeleccionada && (
                <button type="button" onClick={limpiarSeleccionMadre} className={mat.btnLimpiar}>
                  ✕
                </button>
              )}
            </div>
            {madres.length > 0 && (
              <div className={mat.dropdown}>
                {madres.map((madre) => (
                  <div
                    key={madre.id}
                    onClick={() => seleccionarMadre(madre)}
                    className={mat.dropdownItem}
                  >
                    <strong>{madre.nombre_completo}</strong> - DNI: {madre.dni}
                  </div>
                ))}
              </div>
            )}
            {madreSeleccionada && (
              <div className={mat.selectedInfo}>
                <strong>Madre seleccionada:</strong> {madreSeleccionada.nombre_completo} (DNI:{' '}
                {madreSeleccionada.dni})
              </div>
            )}
          </div>

          <div className={layout.formGroup}>
            <label>Cama</label>
            <select
              name="cama_id"
              value={formData.cama_id}
              onChange={handleChange}
              className={layout.formInput}
            >
              <option value="">Seleccionar cama (opcional)</option>
              {camas.map((cama) => (
                <option key={cama.id} value={cama.id}>
                  {cama.numero_cama} {cama.nombre_cama ? `- ${cama.nombre_cama}` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className={layout.formGroup}>
            <label>Fecha y Hora del Parto *</label>
            <input
              type="datetime-local"
              name="fecha_hora_parto"
              value={formData.fecha_hora_parto}
              onChange={handleChange}
              className={layout.formInput}
              required
            />
          </div>

          <div className={layout.formGroup}>
            <label>Tipo de Parto *</label>
            <select
              name="tipo_parto"
              value={formData.tipo_parto}
              onChange={handleChange}
              className={layout.formInput}
              required
            >
              <option value="">Seleccionar tipo</option>
              <option value="vaginal">Vaginal</option>
              <option value="cesarea">Cesárea</option>
              <option value="instrumentado">Instrumentado</option>
            </select>
          </div>

          <div className={layout.formGroup}>
            <label>Médico a Cargo (Pediatra)</label>
            <select
              name="medico_id"
              value={formData.profesional_id ? `prof_${formData.profesional_id}` : formData.medico_id}
              onChange={(e) => {
                const value = e.target.value;
                if (value.startsWith('prof_')) {
                  const profId = value.replace('prof_', '');
                  setFormData((prev) => ({
                    ...prev,
                    medico_id: '',
                    profesional_id: profId,
                  }));
                } else {
                  setFormData((prev) => ({
                    ...prev,
                    medico_id: value,
                    profesional_id: '',
                  }));
                }
              }}
              className={layout.formInput}
            >
              <option value="">Seleccionar pediatra (opcional)</option>
              {medicos.map((medico) => (
                <option key={medico.id} value={medico.id}>
                  {medico.nombre_completo}
                </option>
              ))}
              {profesionales.map((prof) => (
                <option key={`prof_${prof.id}`} value={`prof_${prof.id}`}>
                  {prof.nombre} (Profesional)
                </option>
              ))}
            </select>
          </div>

          <div className={layout.formGroup}>
            <label>Complicaciones</label>
            <textarea
              name="complicaciones"
              value={formData.complicaciones}
              onChange={handleChange}
              className={layout.formTextarea}
              rows="3"
              placeholder="Describa cualquier complicación durante el parto..."
            />
          </div>

          <div className={layout.formGroup}>
            <label>Observaciones</label>
            <textarea
              name="observaciones"
              value={formData.observaciones}
              onChange={handleChange}
              className={layout.formTextarea}
              rows="3"
              placeholder="Observaciones adicionales..."
            />
          </div>

          <div className={layout.formActions}>
            <Button type="button" variant="secondary" onClick={() => navigate('/maternidad/dashboard')}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Guardando...' : 'Guardar Parto'}
            </Button>
          </div>
        </form>
      </div>
    </AppShell>
  );
};

export default RegistrarParto;
