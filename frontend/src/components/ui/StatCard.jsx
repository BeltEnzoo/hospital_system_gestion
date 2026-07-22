import React from 'react';
import layout from '../../styles/appLayout.module.css';

const StatCard = ({ icon, value, label, variant = 'default' }) => (
  <div
    className={
      variant === 'stats'
        ? layout.estadisticaCardStats
        : layout.statCard
    }
  >
    {icon && (
      <div
        className={
          variant === 'stats' ? layout.estadisticaIconStats : layout.statIcon
        }
        aria-hidden
      >
        {icon}
      </div>
    )}
    <div className={layout.statInfo}>
      <div className={layout.statValue}>{value}</div>
      <div className={layout.statLabel}>{label}</div>
    </div>
  </div>
);

export default StatCard;
