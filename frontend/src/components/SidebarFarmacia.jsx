import React from 'react';
import Sidebar from './layout/Sidebar';

const NAV_ITEMS = [
  { to: '/farmacia/dashboard', label: 'Dashboard', icon: '🏠', end: true },
  { to: '/farmacia/medicamentos', label: 'Medicamentos', icon: '💊' },
  { to: '/farmacia/stock', label: 'Control de stock', icon: '📦' },
  { to: '/farmacia/recetas', label: 'Recetas médicas', icon: '📋' },
  { to: '/farmacia/movimientos', label: 'Movimientos', icon: '📊' },
];

const SidebarFarmacia = () => <Sidebar items={NAV_ITEMS} moduleLabel="Farmacia" />;

export default SidebarFarmacia;
