import React from 'react';
import layout from '../../styles/appLayout.module.css';

const PageHeader = ({ title, subtitle, actions, meta }) => (
  <header className={layout.header}>
    <div>
      <h1>{title}</h1>
      {subtitle && <p className={layout.subtitle}>{subtitle}</p>}
    </div>
    {(actions || meta) && (
      <div className={layout.headerInfo}>
        {meta && <span className={layout.date}>{meta}</span>}
        {actions}
      </div>
    )}
  </header>
);

export default PageHeader;
