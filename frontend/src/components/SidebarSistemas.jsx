import React from 'react';
import Sidebar from './layout/Sidebar';

const NAV_ITEMS = [
  { to: '/sistemas/dashboard', label: 'Inicio', icon: '🏠', end: true },
  { to: '/sistemas/gestionar-profesionales', label: 'Gestionar profesionales', icon: '👨‍⚕️' },
  { to: '/sistemas/gestionar-especialidades', label: 'Gestionar especialidades', icon: '🏥' },
  { to: '/sistemas/gestionar-horarios-cupos', label: 'Horarios y cupos', icon: '📅' },
  { to: '/sistemas/gestion-personal', label: 'Añadir personal', icon: '➕' },
  { to: '/sistemas/medicos-guardia', label: 'Médicos de guardia', icon: '🚑' },
  { to: '/sistemas/medicos-uti', label: 'Médicos de UTI', icon: '🏥' },
  { to: '/sistemas/caps/lista', label: 'Gestión de CAPS', icon: '📋' },
  { to: '/sistemas/modos-profesionales', label: 'Modos de trabajo', icon: '🎭' },
];

const SidebarSistemas = () => <Sidebar items={NAV_ITEMS} moduleLabel="Sistemas" />;

export default SidebarSistemas;
