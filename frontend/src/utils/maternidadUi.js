import matStyles from '../styles/maternidadPages.module.css';

export const tipoPartoBadgeClass = (tipo) => {
  const t = (tipo || '').toLowerCase();
  if (t === 'vaginal') return matStyles.tipoPartoVaginal;
  if (t === 'cesarea' || t === 'cesárea') return matStyles.tipoPartoCesarea;
  if (t === 'instrumentado') return matStyles.tipoPartoInstrumentado;
  return matStyles.tipoPartoDefault;
};
