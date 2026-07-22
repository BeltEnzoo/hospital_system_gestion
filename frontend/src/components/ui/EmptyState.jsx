import React from 'react';
import layout from '../../styles/appLayout.module.css';
import Button from './Button';

const EmptyState = ({ icon = '📋', title = 'Sin datos', message, actionLabel, onAction }) => (
  <div className={layout.emptyState}>
    <span className={layout.emptyIcon} aria-hidden style={{ fontSize: '2.5rem' }}>
      {icon}
    </span>
    <h4 style={{ margin: '0 0 0.5rem', color: 'var(--color-text)', fontSize: 'var(--font-size-lg)' }}>
      {title}
    </h4>
    {message && <p style={{ margin: '0 0 1rem', color: 'var(--color-text-muted)' }}>{message}</p>}
    {actionLabel && onAction && (
      <Button variant="primary" onClick={onAction}>
        {actionLabel}
      </Button>
    )}
  </div>
);

export default EmptyState;
