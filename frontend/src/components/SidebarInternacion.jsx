import React from 'react';
import Sidebar from './layout/Sidebar';

const NAV_ITEMS = [
  { to: '/internacion/dashboard', label: 'Dashboard', icon: '🏠', end: true },
  { to: '/internacion/historial', label: 'Historial de altas', icon: '📋' },
  { to: '/internacion/historial-completo', label: 'Historial completo', icon: '📊' },
];

const SidebarInternacion = () => <Sidebar items={NAV_ITEMS} moduleLabel="Internación" />;

export default SidebarInternacion;
