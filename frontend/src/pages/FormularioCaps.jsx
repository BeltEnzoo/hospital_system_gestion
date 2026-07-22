import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import SidebarSistemas from '../components/SidebarSistemas';
import styles from './FormularioCaps.module.css';

const FormularioCaps = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const esEdicion = Boolean(id);

  const [formData, setFormData] = useState({
    nombre: '',
    direccion: '',
    telefono: '',
    tipo: 'basico',
    estado: 'activo'
  });

  const [loading, setLoading] = useState(false);
  const [cargandoDatos, setCargandoDatos] = useState(esEdicion);

  useEffect(() => {
    if (esEdicion) {
      cargarDatosCaps();
    }
  }, [id, esEdicion]);

  const cargarDatosCaps = async () => {
    try {
      setCargandoDatos(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/caps/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        const caps = data.data;
        
        setFormData({
          nombre: caps.nombre || '',
          direccion: caps.direccion || '',
          telefono: caps.telefono || '',
          tipo: caps.tipo || 'basico',
          estado: caps.estado || 'activo'
        });
      } else {
        alert('Error al cargar datos del CAPS');
        navigate('/sistemas/caps');
      }
    } catch (error) {
      console.error('Error al cargar CAPS:', error);
      alert('Error al cargar datos del CAPS');
      navigate('/sistemas/caps');
    } finally {
      setCargandoDatos(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validaciones
    if (!formData.nombre.trim()) {
      alert('El nombre es obligatorio');
      return;
    }
    
    if (!formData.direccion.trim()) {
      alert('La dirección es obligatoria');
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      const url = esEdicion ? `/api/caps/${id}` : '/api/caps';
      const method = esEdicion ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        const data = await response.json();
        const accion = esEdicion ? 'actualizado' : 'creado';
        alert(`CAPS ${accion} exitosamente`);
        navigate('/sistemas/caps');
      } else {
        const error = await response.json();
        alert(error.message || `Error al ${esEdicion ? 'actualizar' : 'crear'} CAPS`);
      }
    } catch (error) {
      console.error('Error al guardar CAPS:', error);
      alert(`Error al ${esEdicion ? 'actualizar' : 'crear'} CAPS`);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/sistemas/caps');
  };

  if (cargandoDatos) {
    return (
      <SidebarSistemas>
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          <p>Cargando datos del CAPS...</p>
        </div>
      </SidebarSistemas>
    );
  }

  return (
    <SidebarSistemas>
      <div className={styles.container}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerContent}>
            <h1>{esEdicion ? '✏️ Editar CAPS' : '➕ Nuevo CAPS'}</h1>
            <p>{esEdicion ? 'Modifica la información del CAPS' : 'Crea un nuevo Centro de Atención Primaria de Salud'}</p>
          </div>
          <button onClick={handleCancel} className={styles.btnCancelar}>
            ← Volver
          </button>
        </div>

        {/* Formulario */}
        <div className={styles.formularioContainer}>
          <form onSubmit={handleSubmit} className={styles.formulario}>
            {/* Información Básica */}
            <div className={styles.seccion}>
              <h2>📋 Información Básica</h2>
              
              <div className={styles.campo}>
                <label htmlFor="nombre">
                  🏥 Nombre del CAPS *
                </label>
                <input
                  type="text"
                  id="nombre"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleChange}
                  placeholder="Ej: Barrio Pachan, CAPS Belen..."
                  required
                  className={styles.input}
                />
              </div>

              <div className={styles.campo}>
                <label htmlFor="direccion">
                  📍 Dirección *
                </label>
                <textarea
                  id="direccion"
                  name="direccion"
                  value={formData.direccion}
                  onChange={handleChange}
                  placeholder="Dirección completa del CAPS..."
                  required
                  rows={3}
                  className={styles.textarea}
                />
              </div>

              <div className={styles.campo}>
                <label htmlFor="telefono">
                  📞 Teléfono
                </label>
                <input
                  type="tel"
                  id="telefono"
                  name="telefono"
                  value={formData.telefono}
                  onChange={handleChange}
                  placeholder="Ej: (011) 1234-5678"
                  className={styles.input}
                />
              </div>
            </div>

            {/* Configuración */}
            <div className={styles.seccion}>
              <h2>⚙️ Configuración</h2>
              
              <div className={styles.camposGrid}>
                <div className={styles.campo}>
                  <label htmlFor="tipo">
                    🏷️ Tipo de CAPS
                  </label>
                  <select
                    id="tipo"
                    name="tipo"
                    value={formData.tipo}
                    onChange={handleChange}
                    className={styles.select}
                  >
                    <option value="basico">Básico</option>
                    <option value="especial">Especial</option>
                  </select>
                  <p className={styles.ayuda}>
                    <strong>Básico:</strong> Vacunación, consultas médicas, enfermería<br/>
                    <strong>Especial:</strong> Incluye consultorios externos (Riganti)
                  </p>
                </div>

                <div className={styles.campo}>
                  <label htmlFor="estado">
                    📊 Estado
                  </label>
                  <select
                    id="estado"
                    name="estado"
                    value={formData.estado}
                    onChange={handleChange}
                    className={styles.select}
                  >
                    <option value="activo">Activo</option>
                    <option value="inactivo">Inactivo</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Acciones */}
            <div className={styles.acciones}>
              <button
                type="button"
                onClick={handleCancel}
                className={styles.btnCancelar}
                disabled={loading}
              >
                ❌ Cancelar
              </button>
              <button
                type="submit"
                className={styles.btnGuardar}
                disabled={loading}
              >
                {loading ? '⏳ Guardando...' : (esEdicion ? '✅ Actualizar' : '💾 Crear')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </SidebarSistemas>
  );
};

export default FormularioCaps;

