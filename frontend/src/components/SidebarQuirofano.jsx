import React from 'react';
import Sidebar from './layout/Sidebar';

const NAV_ITEMS = [
  { to: '/quirofano/dashboard', label: 'Agenda de cirugías', icon: '🗓️', end: true },
  { to: '/quirofano/historial', label: 'Historial de cirugías', icon: '📋' },
];

const SidebarQuirofano = () => <Sidebar items={NAV_ITEMS} moduleLabel="Quirófano" />;

export default SidebarQuirofano;
