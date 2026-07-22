import React from 'react';
import Sidebar from './layout/Sidebar';

const NAV_ITEMS = [
  { to: '/hemoterapia/dashboard', label: 'Dashboard', icon: '🏠', end: true },
  { to: '/hemoterapia/donantes', label: 'Donantes', icon: '🩸' },
  { to: '/hemoterapia/historial', label: 'Historial', icon: '📋' },
];

const SidebarHemoterapia = () => <Sidebar items={NAV_ITEMS} moduleLabel="Hemoterapia" />;

export default SidebarHemoterapia;
