import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import SidebarMaternidad from '../components/SidebarMaternidad';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Card, Button, LoadingSpinner } from '../components/ui';
import mat from '../styles/maternidadPages.module.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const CrearRecienNacido = () => {
  const navigate = useNavigate();
  const { partoId } = useParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [parto, setParto] = useState(null);
  const [camas, setCamas] = useState([]);
  const [loadingParto, setLoadingParto] = useState(true);

  const [formData, setFormData] = useState({
    nombre: '',
    sexo: '',
    fecha_hora_nacimiento: new Date().toISOString().slice(0, 16),
    peso_nacimiento: '',
    talla_nacimiento: '',
    pc_nacimiento: '',
    apgar_1min: '',
    apgar_5min: '',
    cama_id: '',
    observaciones: '',
  });

  useEffect(() => {
    cargarDatos();
  }, [partoId]);

  const cargarDatos = async () => {
    try {
      const token = localStorage.getItem('token');

      const partoResponse = await fetch(`${API}/maternidad/partos/${partoId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (partoResponse.ok) {
        const partoData = await partoResponse.json();
        setParto(partoData.data);

        if (partoData.data.fecha_hora_parto) {
          setFormData((prev) => ({
            ...prev,
            fecha_hora_nacimiento: new Date(partoData.data.fecha_hora_parto)
              .toISOString()
              .slice(0, 16),
          }));
        }
      } else {
        setError('Parto no encontrado');
      }

      const camasResponse = await fetch(`${API}/maternidad/camas/disponibles`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (camasResponse.ok) {
        const camasData = await camasResponse.json();
        setCamas(camasData.data || []);
      }
    } catch (err) {
      console.error('Error al cargar datos:', err);
      setError('Error al cargar datos del parto');
    } finally {
      setLoadingParto(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetFormulario = () => {
    setFormData({
      nombre: '',
      sexo: '',
      fecha_hora_nacimiento: parto?.fecha_hora_parto
        ? new Date(parto.fecha_hora_parto).toISOString().slice(0, 16)
        : new Date().toISOString().slice(0, 16),
      peso_nacimiento: '',
      talla_nacimiento: '',
      pc_nacimiento: '',
      apgar_1min: '',
      apgar_5min: '',
      cama_id: '',
      observaciones: '',
    });
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!formData.fecha_hora_nacimiento || !formData.peso_nacimiento) {
      setError('Faltan datos obligatorios: Fecha/Hora de Nacimiento y Peso');
      setLoading(false);
      return;
    }

    if (formData.apgar_1min && (formData.apgar_1min < 0 || formData.apgar_1min > 10)) {
      setError('Apgar 1 minuto debe estar entre 0 y 10');
      setLoading(false);
      return;
    }

    if (formData.apgar_5min && (formData.apgar_5min < 0 || formData.apgar_5min > 10)) {
      setError('Apgar 5 minutos debe estar entre 0 y 10');
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/maternidad/recien-nacidos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          parto_id: partoId,
          peso_nacimiento: parseFloat(formData.peso_nacimiento),
          talla_nacimiento: formData.talla_nacimiento ? parseInt(formData.talla_nacimiento) : null,
          pc_nacimiento: formData.pc_nacimiento ? parseFloat(formData.pc_nacimiento) : null,
          apgar_1min: formData.apgar_1min ? parseInt(formData.apgar_1min) : null,
          apgar_5min: formData.apgar_5min ? parseInt(formData.apgar_5min) : null,
          cama_id: formData.cama_id || null,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSuccess('Recién nacido registrado exitosamente');
        setFormData({
          nombre: '',
          sexo: '',
          fecha_hora_nacimiento: parto?.fecha_hora_parto
            ? new Date(parto.fecha_hora_parto).toISOString().slice(0, 16)
            : new Date().toISOString().slice(0, 16),
          peso_nacimiento: '',
          talla_nacimiento: '',
          pc_nacimiento: '',
          apgar_1min: '',
          apgar_5min: '',
          cama_id: '',
          observaciones: '',
        });
        cargarDatos();
      } else {
        setError(data.message || 'Error al registrar recién nacido');
      }
    } catch (err) {
      console.error('Error al registrar recién nacido:', err);
      setError('Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  if (loadingParto) {
    return (
      <AppShell sidebar={<SidebarMaternidad />}>
        <div className={layout.container}>
          <LoadingSpinner message="Cargando información del parto..." />
        </div>
      </AppShell>
    );
  }

  if (!parto) {
    return (
      <AppShell sidebar={<SidebarMaternidad />}>
        <div className={layout.container}>
          <p className={layout.errorMessage}>Parto no encontrado</p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell sidebar={<SidebarMaternidad />}>
      <div className={layout.container}>
        <PageHeader
          title="Registrar recién nacido"
          subtitle={`Agregar recién nacido al parto de ${parto.madre_nombre}`}
        />

        <Card title="Información del parto">
          <div className={mat.partoMeta}>
            <div>
              <strong>Madre:</strong> {parto.madre_nombre}
            </div>
            <div>
              <strong>DNI:</strong> {parto.madre_dni}
            </div>
            <div>
              <strong>Fecha Parto:</strong>{' '}
              {new Date(parto.fecha_hora_parto).toLocaleString('es-AR')}
            </div>
            <div>
              <strong>Tipo:</strong> {parto.tipo_parto}
            </div>
            <div>
              <strong>Cama:</strong> {parto.numero_cama || 'Sin asignar'}
            </div>
          </div>
        </Card>

        {error && <p className={layout.errorMessage}>{error}</p>}
        {success && <p className={layout.successMessage}>{success}</p>}

        <form onSubmit={handleSubmit} className={mat.formCard}>
          <div className={layout.formGroup}>
            <label>Nombre del Recién Nacido</label>
            <input
              type="text"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              className={layout.formInput}
              placeholder="Nombre (opcional, puede asignarse después)"
            />
          </div>

          <div className={layout.formGroup}>
            <label>Sexo</label>
            <select
              name="sexo"
              value={formData.sexo}
              onChange={handleChange}
              className={layout.formInput}
            >
              <option value="">Seleccionar sexo (opcional)</option>
              <option value="masculino">Masculino</option>
              <option value="femenino">Femenino</option>
              <option value="indeterminado">Indeterminado</option>
            </select>
          </div>

          <div className={layout.formGroup}>
            <label>Fecha y Hora de Nacimiento *</label>
            <input
              type="datetime-local"
              name="fecha_hora_nacimiento"
              value={formData.fecha_hora_nacimiento}
              onChange={handleChange}
              className={layout.formInput}
              required
            />
          </div>

          <div className={layout.filtrosGrid}>
            <div className={layout.formGroup}>
              <label>Peso al Nacer (kg) *</label>
              <input
                type="number"
                name="peso_nacimiento"
                value={formData.peso_nacimiento}
                onChange={handleChange}
                className={layout.formInput}
                step="0.01"
                min="0"
                max="10"
                placeholder="Ej: 3.250"
                required
              />
            </div>

            <div className={layout.formGroup}>
              <label>Talla al Nacer (cm)</label>
              <input
                type="number"
                name="talla_nacimiento"
                value={formData.talla_nacimiento}
                onChange={handleChange}
                className={layout.formInput}
                min="0"
                max="100"
                placeholder="Ej: 50"
              />
            </div>

            <div className={layout.formGroup}>
              <label>Perímetro Cefálico (cm)</label>
              <input
                type="number"
                name="pc_nacimiento"
                value={formData.pc_nacimiento}
                onChange={handleChange}
                className={layout.formInput}
                step="0.1"
                min="0"
                max="50"
                placeholder="Ej: 35.5"
              />
            </div>
          </div>

          <div className={layout.filtrosGrid}>
            <div className={layout.formGroup}>
              <label>Apgar 1 minuto (0-10)</label>
              <input
                type="number"
                name="apgar_1min"
                value={formData.apgar_1min}
                onChange={handleChange}
                className={layout.formInput}
                min="0"
                max="10"
                placeholder="0-10"
              />
            </div>

            <div className={layout.formGroup}>
              <label>Apgar 5 minutos (0-10)</label>
              <input
                type="number"
                name="apgar_5min"
                value={formData.apgar_5min}
                onChange={handleChange}
                className={layout.formInput}
                min="0"
                max="10"
                placeholder="0-10"
              />
            </div>
          </div>

          <div className={layout.formGroup}>
            <label>Cuna (Cama para RN)</label>
            <select
              name="cama_id"
              value={formData.cama_id}
              onChange={handleChange}
              className={layout.formInput}
            >
              <option value="">Sin asignar (comparte cama con madre)</option>
              {camas.map((cama) => (
                <option key={cama.id} value={cama.id}>
                  {cama.numero_cama} {cama.nombre_cama ? `- ${cama.nombre_cama}` : ''}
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
              placeholder="Observaciones sobre el recién nacido..."
            />
          </div>

          <div className={layout.formActions}>
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/maternidad/partos-activos')}
            >
              Volver a Partos
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Guardando...' : 'Guardar Recién Nacido'}
            </Button>
            {success && (
              <Button type="button" variant="secondary" onClick={resetFormulario}>
                Agregar Otro RN
              </Button>
            )}
          </div>
        </form>
      </div>
    </AppShell>
  );
};

export default CrearRecienNacido;
