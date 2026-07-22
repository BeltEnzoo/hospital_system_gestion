import React from 'react';
import Sidebar from './layout/Sidebar';

const NAV_ITEMS = [
  { to: '/medico-terapia/dashboard', label: 'Dashboard', icon: '🏠', end: true },
  { to: '/medico-terapia/pacientes', label: 'Pacientes UTI', icon: '👥' },
  { to: '/medico-terapia/ingreso', label: 'Ingreso UTI', icon: '➕' },
  { to: '/medico-terapia/camas', label: 'Camas UTI', icon: '🛏️' },
  { to: '/medico-terapia/indicaciones', label: 'Indicaciones', icon: '📋' },
  { to: '/medico-terapia/historia-clinica', label: 'Historia clínica', icon: '🩺' },
];

const SidebarMedicoUTI = () => <Sidebar items={NAV_ITEMS} moduleLabel="Médico UTI" />;

export default SidebarMedicoUTI;
