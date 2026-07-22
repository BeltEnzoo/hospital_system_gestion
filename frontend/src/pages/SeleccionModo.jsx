import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './SeleccionModo.module.css';

const SeleccionModo = () => {
  const navigate = useNavigate();
  const [modosDisponibles, setModosDisponibles] = useState([]);
  const [sesionActual, setSesionActual] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');

  useEffect(() => {
    verificarSesionActual();
    cargarModosDisponibles();
  }, []);

  const verificarSesionActual = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/profesional/sesion/actual', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.data) {
          // Si ya hay una sesión activa, mostrar la sesión actual
          const sesion = data.data;
          console.log('✅ Sesión activa encontrada:', sesion);
          // NO redirigir automáticamente, dejar que el usuario elija
        }
      }
    } catch (error) {
      console.error('Error al verificar sesión:', error);
    }
  };

  const cargarModosDisponibles = async () => {
    try {
      setErrorCarga('');
      const token = localStorage.getItem('token');
      const response = await fetch('/api/profesional/modos', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setModosDisponibles(data.data || []);
      } else {
        const err = await response.json().catch(() => ({}));
        const msg = err.message || `Error al cargar modos (${response.status})`;
        console.error('Error al cargar modos disponibles:', msg);
        setErrorCarga(msg);
      }
    } catch (error) {
      console.error('Error al cargar modos:', error);
      setErrorCarga('No se pudo conectar con el servidor. Verificá que el backend esté activo.');
    } finally {
      setLoading(false);
    }
  };

  const redirigirSegunRol = () => {
    const rol = localStorage.getItem('rol');
    console.log('🎯 Rol actual:', rol);
    
    switch (rol) {
      case 'medico':
      case 'medico/a':
      case 'médico':
      case 'médico/a':
        console.log('🏥 Redirigiendo a dashboard médico');
        navigate('/medico/dashboard');
        break;
      case 'medico_guardia':
        console.log('🚑 Redirigiendo a dashboard médico guardia');
        navigate('/medico-guardia/dashboard');
        break;
      case 'medico_terapia':
        console.log('🏥 Redirigiendo a dashboard médico terapia');
        navigate('/medico-terapia/dashboard');
        break;
      case 'enfermeria_uti':
        console.log('👩‍⚕️ Redirigiendo a dashboard enfermería UTI');
        navigate('/enfermeria-uti/dashboard');
        break;
      case 'internacion':
        console.log('🏥 Redirigiendo a dashboard internación');
        navigate('/internacion/dashboard');
        break;
      default:
        console.log('❓ Rol no reconocido, redirigiendo a dashboard general');
        navigate('/dashboard');
    }
  };

  const iniciarSesionModo = async (modo, capsId = null) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/profesional/sesion/iniciar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          modo: modo,
          caps_id: capsId
        })
      });

      if (response.ok) {
        const data = await response.json();
        
        // Ambos modos redirigen al dashboard médico
        // El contexto se maneja en el dashboard según la sesión activa
        redirigirSegunRol();
      } else {
        const error = await response.json();
        alert(error.message || 'Error al iniciar sesión');
      }
    } catch (error) {
      console.error('Error al iniciar sesión:', error);
      alert('Error al iniciar sesión');
    }
  };

  const getModosHospital = () => {
    return modosDisponibles.filter(modo => modo.modo === 'hospital');
  };

  const getModosCaps = () => {
    return modosDisponibles.filter(modo => modo.modo === 'caps');
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner}></div>
        <p>Cargando modos disponibles...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>🎭 Selecciona tu modo de trabajo</h1>
        <p>¿Dónde vas a trabajar hoy?</p>
      </div>

      <div className={styles.modosContainer}>
        {/* Modo Hospital */}
        {getModosHospital().length > 0 && (
          <div className={styles.modoCard}>
            <div className={styles.modoIcon}>🏥</div>
            <div className={styles.modoContent}>
              <h2>Hospital Eva Perón</h2>
              <p>Consultas, guardia, UTI, especialidades...</p>
              <ul className={styles.modoList}>
                <li>📋 Historia clínica completa</li>
                <li>🚑 Guardia y emergencias</li>
                <li>🏥 UTI y terapia intensiva</li>
                <li>🔬 Laboratorio e imágenes</li>
                <li>💊 Farmacia y recetas</li>
              </ul>
            </div>
            <button 
              className={styles.btnHospital}
              onClick={() => iniciarSesionModo('hospital')}
            >
              🏥 Trabajar en Hospital
            </button>
          </div>
        )}

        {/* Modo CAPS */}
        {getModosCaps().length > 0 && (
          <div className={styles.modoCard}>
            <div className={styles.modoIcon}>🏘️</div>
            <div className={styles.modoContent}>
              <h2>Centros de Atención Primaria</h2>
              <p>Atención primaria en CAPS del distrito</p>
              <div className={styles.capsList}>
                <h3>CAPS disponibles:</h3>
                {getModosCaps().map((modo) => (
                  <div key={modo.id} className={styles.capsItem}>
                    <div className={styles.capsInfo}>
                      <h4>🏘️ {modo.caps_nombre}</h4>
                      <p>{modo.caps_direccion}</p>
                      <span className={`${styles.tipoCaps} ${modo.caps_tipo === 'especial' ? styles.especial : styles.basico}`}>
                        {modo.caps_tipo === 'especial' ? '🏥 Especial' : '🏘️ Básico'}
                      </span>
                    </div>
                    <button 
                      className={styles.btnCaps}
                      onClick={() => iniciarSesionModo('caps', modo.caps_id)}
                    >
                      Trabajar aquí
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Sin modos disponibles */}
        {modosDisponibles.length === 0 && (
          <div className={styles.sinModos}>
            <div className={styles.sinModosIcon}>❌</div>
            <h3>No tienes modos disponibles</h3>
            <p>
              {errorCarga ||
                'Contacta al administrador para configurar tus modos de trabajo'}
            </p>
            <button 
              className={styles.btnContactar}
              onClick={() => navigate('/portalinterno/login')}
            >
              Volver al login
            </button>
          </div>
        )}
      </div>

      <div className={styles.footer}>
        <button 
          className={styles.btnLogout}
          onClick={() => {
            localStorage.clear();
            navigate('/portalinterno/login');
          }}
        >
          🔓 Cerrar sesión
        </button>
      </div>
    </div>
  );
};

export default SeleccionModo;
