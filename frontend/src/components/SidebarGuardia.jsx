import React from 'react';
import Sidebar from './layout/Sidebar';

const NAV_ITEMS = [
  { to: '/guardia/dashboard', label: 'Inicio', icon: '🏠', end: true },
  { to: '/guardia/historial', label: 'Historial', icon: '📋' },
  { to: '/guardia/camas-observacion', label: 'Camas observación', icon: '🏥' },
];

const SidebarGuardia = () => <Sidebar items={NAV_ITEMS} moduleLabel="Guardia" />;

export default SidebarGuardia;
