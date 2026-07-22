import React from 'react';
import Sidebar from './layout/Sidebar';

const NAV_ITEMS = [
  { to: '/medico/dashboard', label: 'Inicio', icon: '🏠', end: true },
  { to: '/medico/historia-clinica', label: 'Historia clínica', icon: '📋' },
  { to: '/medico/solicitar-imagenes', label: 'Solicitar imágenes', icon: '🩻' },
  { to: '/medico/generar-receta', label: 'Generar receta', icon: '💊' },
  { to: '/medico/mis-recetas', label: 'Mis recetas', icon: '📋' },
];

const SidebarMedico = () => <Sidebar items={NAV_ITEMS} moduleLabel="Médico" />;

export default SidebarMedico;
