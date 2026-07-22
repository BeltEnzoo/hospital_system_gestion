import React from 'react';
import Sidebar from './layout/Sidebar';

const NAV_ITEMS = [
  { to: '/estadistica/dashboard', label: 'Dashboard general', icon: '📈', end: true },
  { to: '/estadistica/maternidad', label: 'Maternidad', icon: '🤱' },
  { to: '/estadistica/internacion', label: 'Internación', icon: '🏥' },
  { to: '/estadistica/caps', label: 'CAPS', icon: '🏡' },
  { to: '/estadistica/uti', label: 'UTI', icon: '🧪' },
  { to: '/estadistica/guardia', label: 'Guardia', icon: '🚑' },
  { to: '/estadistica/vacunacion', label: 'Vacunación', icon: '💉' },
  { to: '/estadistica/consultorios', label: 'Consultorios', icon: '🩺' },
  { to: '/estadistica/cirugia', label: 'Cirugía', icon: '🔪' },
  { to: '/estadistica/laboratorio', label: 'Laboratorio', icon: '🧪' },
  { to: '/estadistica/hemoterapia', label: 'Hemoterapia', icon: '🩸' },
  { to: '/estadistica/obitos', label: 'Óbitos', icon: '⚱️' },
];

const SidebarEstadistica = () => <Sidebar items={NAV_ITEMS} moduleLabel="Estadísticas" />;

export default SidebarEstadistica;
