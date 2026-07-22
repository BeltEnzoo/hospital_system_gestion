import gStyles from '../styles/guardiaPages.module.css';

export const urgenciaBadgeClass = (nivel) => {
  const base = gStyles.urgenciaBadge;
  const n = (nivel || '').toLowerCase();
  if (n === 'alta') return `${base} ${gStyles.urgenciaAlta}`;
  if (n === 'media') return `${base} ${gStyles.urgenciaMedia}`;
  if (n === 'baja') return `${base} ${gStyles.urgenciaBaja}`;
  return base;
};
