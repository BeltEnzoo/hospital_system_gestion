import React from 'react';
import styles from './Card.module.css';

const Card = ({ title, description, children, compact = false, className = '', headerAction }) => (
  <section className={`${styles.card} ${compact ? styles.compact : ''} ${className}`.trim()}>
    {(title || description || headerAction) && (
      <header className={styles.header}>
        <div>
          {title && <h2 className={styles.title}>{title}</h2>}
          {description && <p className={styles.description}>{description}</p>}
        </div>
        {headerAction}
      </header>
    )}
    <div className={styles.body}>{children}</div>
  </section>
);

export default Card;
