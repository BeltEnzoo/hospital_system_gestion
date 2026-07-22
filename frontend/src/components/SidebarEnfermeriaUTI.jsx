import React from 'react';
import Sidebar from './layout/Sidebar';

const NAV_ITEMS = [
  { to: '/enfermeria-uti/dashboard', label: 'Dashboard', icon: '🏠', end: true },
  { to: '/enfermeria-uti/pacientes', label: 'Pacientes', icon: '👥' },
  { to: '/enfermeria-uti/indicaciones', label: 'Indicaciones', icon: '📋' },
];

const SidebarEnfermeriaUTI = () => <Sidebar items={NAV_ITEMS} moduleLabel="Enfermería UTI" />;

export default SidebarEnfermeriaUTI;
