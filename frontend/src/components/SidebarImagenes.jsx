import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './layout/Sidebar';
import { buildSidebarEstudiosItems } from '../constants/imagenesEstudios';
import { IMAGENES_ORDENES_UPDATED } from '../utils/imagenesEvents';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const SidebarImagenes = () => {
  const [badges, setBadges] = useState({});

  const cargarContadores = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${API}/ordenes-imagenes/imagenes/contadores`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const { contadores } = await response.json();
        setBadges(contadores || {});
      }
    } catch (err) {
      console.error('Error al cargar contadores de imágenes:', err);
    }
  }, []);

  useEffect(() => {
    cargarContadores();
    const interval = setInterval(cargarContadores, 20000);
    window.addEventListener(IMAGENES_ORDENES_UPDATED, cargarContadores);
    return () => {
      clearInterval(interval);
      window.removeEventListener(IMAGENES_ORDENES_UPDATED, cargarContadores);
    };
  }, [cargarContadores]);

  const items = [
    { to: '/imagenes/dashboard', label: 'Dashboard', icon: '📊', end: true },
    { to: '/imagenes/turnos', label: 'Gestionar turnos', icon: '📅' },
    { to: '/imagenes/registro', label: 'Registro de estudios', icon: '📋' },
    ...buildSidebarEstudiosItems('/imagenes', badges),
  ];

  return <Sidebar items={items} moduleLabel="Imágenes" />;
};

export default SidebarImagenes;
