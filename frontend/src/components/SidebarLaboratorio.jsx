import React from 'react';
import Sidebar from './layout/Sidebar';

const NAV_ITEMS = [
  { to: '/laboratorio/dashboard', label: 'Dashboard', icon: '📊', end: true },
  { to: '/laboratorio/turnos', label: 'Gestionar turnos', icon: '📅' },
  { to: '/laboratorio/ordenes', label: 'Órdenes médicas', icon: '🔬' },
];

const SidebarLaboratorio = () => <Sidebar items={NAV_ITEMS} moduleLabel="Laboratorio" />;

export default SidebarLaboratorio;
