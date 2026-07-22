import React from 'react';
import layout from '../../styles/appLayout.module.css';

/**
 * Envuelve Sidebar + área de contenido con layout consistente.
 */
const AppShell = ({ sidebar, children, className = '' }) => (
  <div className={layout.pageContainer}>
    {sidebar}
    <main className={`${layout.mainContent} ${className}`.trim()}>{children}</main>
  </div>
);

export default AppShell;
export { layout as appLayout };
