import React from 'react';
import styles from './Badge.module.css';

const VARIANTS = {
  default: styles.default,
  success: styles.success,
  warning: styles.warning,
  error: styles.error,
  info: styles.info,
};

const Badge = ({ children, variant = 'default', className = '' }) => (
  <span className={`${styles.badge} ${VARIANTS[variant] || VARIANTS.default} ${className}`.trim()}>
    {children}
  </span>
);

export default Badge;
