import React from 'react';
import layout from '../../styles/appLayout.module.css';

const LoadingSpinner = ({ message = 'Cargando...' }) => (
  <div className={layout.loadingState} role="status" aria-live="polite">
    <div className={layout.loadingSpinner} />
    <p>{message}</p>
  </div>
);

export default LoadingSpinner;
