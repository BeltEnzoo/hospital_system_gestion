import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SidebarMaternidad from '../components/SidebarMaternidad';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Button } from '../components/ui';
import mat from '../styles/maternidadPages.module.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const DarAlta = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [partos, setPartos] = useState([]);
  const [recienNacidos, setRecienNacidos] = useState([]);
  const [medicos, setMedicos] = useState([]);
  const [profesionales, setProfesionales] = useState([]);

  const [formData, setFormData] = useState({
    parto_id: '',
    recien_nacido_id: '',
    fecha_hora_alta: new Date().toISOString().slice(0, 16),
    tipo_alta: '',
    condiciones_alta: '',
    instrucciones_seguimiento: '',
    proxima_consulta: '',
    medico_id: '',
    profesional_id: '',
    observaciones: '',
    es_fallecido: false,
    tipo_fallecido: '',
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  useEffect(() => {
    if (formData.parto_id) {
      cargarRecienNacidos(formData.parto_id);
    }
  }, [formData.parto_id]);

  const cargarDatos = async () => {
    try {
      const token = localStorage.getItem('token');

      const partosResponse = await fetch(`${API}/maternidad/partos/activos`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (partosResponse.ok) {
        const partosData = await partosResponse.json();
        setPartos(partosData.data || []);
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

  const cargarRecienNacidos = async (partoId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/maternidad/partos/${partoId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setRecienNacidos(data.data.recien_nacidos || []);
      }
    } catch (err) {
      console.error('Error al cargar recién nacidos:', err);
    }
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

    if (!formData.parto_id || !formData.fecha_hora_alta) {
      setError('Faltan datos obligatorios: parto y fecha/hora de alta');
      setLoading(false);
      return;
    }

    if (formData.es_fallecido) {
      if (!formData.tipo_fallecido) {
        setError('Debe especificar quién falleció');
        setLoading(false);
        return;
      }
      if (
        (formData.tipo_fallecido === 'bebe' || formData.tipo_fallecido === 'ambos') &&
        !formData.recien_nacido_id
      ) {
        setError('Para fallecimiento de bebé, debe seleccionar un recién nacido');
        setLoading(false);
        return;
      }
    } else {
      if (!formData.tipo_alta) {
        setError('Debe seleccionar el tipo de alta');
        setLoading(false);
        return;
      }
      if (
        (formData.tipo_alta === 'bebe' ||
          formData.tipo_alta === 'conjunta' ||
          formData.tipo_alta === 'separada') &&
        !formData.recien_nacido_id
      ) {
        setError('Para alta de bebé, conjunta o separada, debe seleccionar un recién nacido');
        setLoading(false);
        return;
      }
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/maternidad/altas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSuccess(
          formData.es_fallecido
            ? 'Fallecimiento registrado exitosamente'
            : 'Alta registrada exitosamente'
        );
        setTimeout(() => {
          navigate('/maternidad/dashboard');
        }, 2000);
      } else {
        setError(
          data.message ||
            (formData.es_fallecido ? 'Error al registrar fallecimiento' : 'Error al registrar alta')
        );
      }
    } catch (err) {
      console.error('Error al registrar alta:', err);
      setError('Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell sidebar={<SidebarMaternidad />}>
      <div className={layout.container}>
        <PageHeader
          title={formData.es_fallecido ? 'Registrar fallecimiento' : 'Dar alta'}
          subtitle={
            formData.es_fallecido
              ? 'Registra el fallecimiento de madre y/o recién nacido'
              : 'Registra el alta de madre y/o recién nacido'
          }
        />

        {error && <p className={layout.errorMessage}>{error}</p>}
        {success && <p className={layout.successMessage}>{success}</p>}

        <form onSubmit={handleSubmit} className={mat.formCard}>
          <div className={layout.formGroup}>
            <label>Parto *</label>
            <select
              name="parto_id"
              value={formData.parto_id}
              onChange={handleChange}
              className={layout.formInput}
              required
            >
              <option value="">Seleccionar parto</option>
              {partos.map((parto) => (
                <option key={parto.id} value={parto.id}>
                  {parto.madre_nombre} -{' '}
                  {new Date(parto.fecha_hora_parto).toLocaleDateString('es-AR')}
                </option>
              ))}
            </select>
          </div>

          {formData.parto_id && recienNacidos.length > 0 && (
            <div className={layout.formGroup}>
              <label>Recién Nacido (si aplica)</label>
              <select
                name="recien_nacido_id"
                value={formData.recien_nacido_id}
                onChange={handleChange}
                className={layout.formInput}
              >
                <option value="">Ninguno (solo alta de madre)</option>
                {recienNacidos.map((rn) => (
                  <option key={rn.id} value={rn.id}>
                    {rn.nombre || 'Sin nombre'} - {rn.peso_nacimiento}kg
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className={layout.formGroup}>
            <label>Fecha y Hora de Alta *</label>
            <input
              type="datetime-local"
              name="fecha_hora_alta"
              value={formData.fecha_hora_alta}
              onChange={handleChange}
              className={layout.formInput}
              required
            />
          </div>

          <div className={layout.formGroup}>
            <label>
              <input
                type="checkbox"
                name="es_fallecido"
                checked={formData.es_fallecido}
                onChange={(e) => {
                  setFormData((prev) => ({
                    ...prev,
                    es_fallecido: e.target.checked,
                    tipo_fallecido: e.target.checked ? prev.tipo_fallecido : '',
                    tipo_alta: e.target.checked ? '' : prev.tipo_alta,
                  }));
                }}
                style={{ marginRight: '8px' }}
              />
              Es fallecimiento
            </label>
          </div>

          {formData.es_fallecido ? (
            <div className={layout.formGroup}>
              <label>Quién falleció *</label>
              <select
                name="tipo_fallecido"
                value={formData.tipo_fallecido}
                onChange={handleChange}
                className={layout.formInput}
                required
              >
                <option value="">Seleccionar</option>
                <option value="madre">Madre</option>
                <option value="bebe">Bebé</option>
                <option value="ambos">Ambos</option>
              </select>
            </div>
          ) : (
            <div className={layout.formGroup}>
              <label>Tipo de Alta *</label>
              <select
                name="tipo_alta"
                value={formData.tipo_alta}
                onChange={handleChange}
                className={layout.formInput}
                required
              >
                <option value="">Seleccionar tipo</option>
                <option value="conjunta">Conjunta (Madre y Bebé)</option>
                <option value="madre">Solo Madre</option>
                <option value="bebe">Solo Bebé</option>
                <option value="separada">Separada</option>
              </select>
            </div>
          )}

          <div className={layout.formGroup}>
            <label>Condiciones al Alta</label>
            <textarea
              name="condiciones_alta"
              value={formData.condiciones_alta}
              onChange={handleChange}
              className={layout.formTextarea}
              rows="3"
              placeholder="Condiciones médicas al momento del alta..."
            />
          </div>

          <div className={layout.formGroup}>
            <label>Instrucciones de Seguimiento</label>
            <textarea
              name="instrucciones_seguimiento"
              value={formData.instrucciones_seguimiento}
              onChange={handleChange}
              className={layout.formTextarea}
              rows="3"
              placeholder="Instrucciones para el seguimiento post-alta..."
            />
          </div>

          <div className={layout.formGroup}>
            <label>Próxima Consulta</label>
            <input
              type="date"
              name="proxima_consulta"
              value={formData.proxima_consulta}
              onChange={handleChange}
              className={layout.formInput}
            />
          </div>

          <div className={layout.formGroup}>
            <label>Médico que Autoriza (Pediatra)</label>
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
              {loading
                ? 'Registrando...'
                : formData.es_fallecido
                  ? 'Registrar Fallecimiento'
                  : 'Registrar Alta'}
            </Button>
          </div>
        </form>
      </div>
    </AppShell>
  );
};

export default DarAlta;
