import React from 'react';
import Sidebar from './layout/Sidebar';

const NAV_ITEMS = [
  { to: '/maternidad/dashboard', label: 'Dashboard', icon: '📊', end: true },
  { to: '/maternidad/registrar-parto', label: 'Registrar parto', icon: '📝' },
  { to: '/maternidad/partos-activos', label: 'Partos activos', icon: '🤱' },
  { to: '/maternidad/recien-nacidos', label: 'Recién nacidos', icon: '👶' },
  { to: '/maternidad/dar-alta', label: 'Dar alta', icon: '✅' },
  { to: '/maternidad/historial', label: 'Historial de partos', icon: '📋' },
  { to: '/maternidad/internaciones-pediatricas', label: 'Intern. pediátricas', icon: '🏥' },
  { to: '/maternidad/internaciones-pediatricas/registrar', label: 'Registrar internación', icon: '➕' },
  { to: '/maternidad/internaciones-pediatricas/activas', label: 'Internaciones activas', icon: '📋' },
  { to: '/maternidad/internaciones-pediatricas/historial', label: 'Historial pediátrico', icon: '📊' },
];

const SidebarMaternidad = () => <Sidebar items={NAV_ITEMS} moduleLabel="Maternidad" />;

export default SidebarMaternidad;
