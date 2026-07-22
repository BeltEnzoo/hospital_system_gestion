import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import styles from './Sidebar.module.css';

/**
 * Sidebar unificado para todos los módulos internos.
 * @param {Array<{to: string, label: string, end?: boolean}>} items
 * @param {string} moduleLabel - Subtítulo opcional bajo el nombre del hospital
 */
const Sidebar = ({ items = [], moduleLabel = '' }) => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('rol');
    localStorage.removeItem('nombre_completo');
    localStorage.removeItem('id');
    localStorage.clear();
    navigate('/portalinterno/login');
  };

  const sidebarClass = [
    styles.sidebar,
    isMobile && (open ? styles.sidebarOpen : styles.sidebarClosed),
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      {isMobile && !open && (
        <button
          type="button"
          className={styles.hamburger}
          onClick={() => setOpen(true)}
          aria-label="Abrir menú"
        >
          <span />
          <span />
          <span />
        </button>
      )}
      {isMobile && open && (
        <div
          className={styles.overlay}
          onClick={() => setOpen(false)}
          role="presentation"
        />
      )}
      <aside className={sidebarClass}>
        <div className={styles.logo}>
          Hospital Eva Perón
          {moduleLabel ? <span className={styles.logoSub}>{moduleLabel}</span> : null}
        </div>
        <nav className={styles.menu}>
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                [styles.navLink, isActive ? styles.active : ''].filter(Boolean).join(' ')
              }
              onClick={() => isMobile && setOpen(false)}
            >
              <span className={styles.navLabel}>
                {item.icon ? `${item.icon} ` : ''}
                {item.label}
              </span>
              {item.badge > 0 ? (
                <span className={styles.navBadge} aria-label={`${item.badge} pendiente(s)`}>
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              ) : null}
            </NavLink>
          ))}
        </nav>
        <button type="button" onClick={handleLogout} className={styles.logoutButton}>
          Cerrar sesión
        </button>
      </aside>
    </>
  );
};

export default Sidebar;
