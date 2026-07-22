import { useState, useEffect } from 'react';

/** Roles que usan sesión CAPS/hospital en /api/profesional/sesion/actual */
const ROLES_SESION_PROFESIONAL = new Set([
  'medico',
  'medico/a',
  'médico',
  'médico/a',
  'medico_guardia',
  'medico_terapia',
  'enfermeria_uti',
  'internacion',
]);

export const useContextoTrabajo = () => {
  const [contextoTrabajo, setContextoTrabajo] = useState(null);
  const [capsId, setCapsId] = useState(null);
  const [loading, setLoading] = useState(true);

  const obtenerContextoTrabajo = async () => {
    const rol = localStorage.getItem('rol');
    if (!rol || !ROLES_SESION_PROFESIONAL.has(rol)) {
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/profesional/sesion/actual', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.data) {
          setContextoTrabajo(data.data);
          if (data.data.modo === 'caps') {
            setCapsId(data.data.caps_id);
          } else {
            setCapsId(null);
          }
        }
      }
    } catch (error) {
      console.error('Error al obtener contexto de trabajo:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    obtenerContextoTrabajo();
  }, []);

  // Función para obtener el caps_id actual
  const getCapsId = () => {
    return capsId;
  };

  // Función para verificar si está en modo CAPS
  const isCapsMode = () => {
    return contextoTrabajo && contextoTrabajo.modo === 'caps';
  };

  // Función para obtener el nombre del CAPS
  const getCapsNombre = () => {
    return contextoTrabajo?.caps_nombre || null;
  };

  // Función para obtener la dirección del CAPS
  const getCapsDireccion = () => {
    return contextoTrabajo?.caps_direccion || null;
  };

  return {
    contextoTrabajo,
    capsId,
    loading,
    getCapsId,
    isCapsMode,
    getCapsNombre,
    getCapsDireccion,
    refreshContexto: obtenerContextoTrabajo
  };
};

