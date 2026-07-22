import React from 'react';
import Sidebar from './layout/Sidebar';

const NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Inicio', icon: '🏠', end: true },
  { to: '/admin/aprobar-usuarios', label: 'Aprobar usuarios', icon: '✅' },
  { to: '/admin/gestion-turnos', label: 'Gestión de turnos', icon: '📅' },
  { to: '/admin/cargar-turno', label: 'Asignar turnos', icon: '➕' },
  { to: '/admin/gestion-pacientes', label: 'Gestión de pacientes', icon: '👥' },
];

const SidebarAdmin = () => <Sidebar items={NAV_ITEMS} moduleLabel="Administración" />;

export default SidebarAdmin;
