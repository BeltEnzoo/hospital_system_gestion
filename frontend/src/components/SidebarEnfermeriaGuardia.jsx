import React from 'react';
import Sidebar from './layout/Sidebar';

const NAV_ITEMS = [
  { to: '/enfermeria-guardia/dashboard', label: 'Dashboard', icon: '📊', end: true },
  { to: '/enfermeria-guardia/signos-vitales', label: 'Signos vitales', icon: '💓' },
  { to: '/enfermeria-guardia/inyectables-pendientes', label: 'Inyectables pendientes', icon: '💉' },
  { to: '/enfermeria-guardia/historial-inyectables', label: 'Historial inyectables', icon: '📋' },
];

const SidebarEnfermeriaGuardia = () => (
  <Sidebar items={NAV_ITEMS} moduleLabel="Enfermería de guardia" />
);

export default SidebarEnfermeriaGuardia;
