import React from 'react';
import Sidebar from './layout/Sidebar';

const NAV_ITEMS = [
  { to: '/medico-guardia/dashboard', label: 'Dashboard', icon: '🏠', end: true },
  { to: '/medico-guardia/historia-clinica', label: 'Historia clínica', icon: '🩺' },
  { to: '/medico-guardia/solicitar-imagenes', label: 'Solicitar imágenes', icon: '🩻' },
];

const SidebarMedicoGuardia = () => <Sidebar items={NAV_ITEMS} moduleLabel="Médico de guardia" />;

export default SidebarMedicoGuardia;
