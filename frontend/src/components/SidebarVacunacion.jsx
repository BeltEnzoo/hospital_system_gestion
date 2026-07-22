import React from 'react';
import Sidebar from './layout/Sidebar';

const NAV_ITEMS = [
  { to: '/vacunacion/dashboard', label: 'Inicio', icon: '🏠', end: true },
  { to: '/vacunacion/aplicar-vacuna', label: 'Aplicar vacuna', icon: '💉' },
  { to: '/vacunacion/buscar-paciente', label: 'Buscar paciente', icon: '🔍' },
  { to: '/vacunacion/control-stock', label: 'Control de stock', icon: '📦' },
  { to: '/vacunacion/recordatorios', label: 'Recordatorios', icon: '⏰' },
];

const SidebarVacunacion = () => <Sidebar items={NAV_ITEMS} moduleLabel="Vacunación" />;

export default SidebarVacunacion;
