import React from 'react';
import SidebarAdmin from '../components/SidebarAdmin';
import styles from './AdminDashboard.module.css';

const nombre = localStorage.getItem('nombre_completo') || 'Usuario';
const rol = localStorage.getItem('rol') || 'administrativo';

function getIniciales(nombre) {
  return nombre
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

const AdminDashboard = () => {
  return (
    <div className={styles.adminDashboard}>
      <SidebarAdmin />
      <main className={styles.mainAdmin}>
        <div className={styles.turnosFull}>
          <div style={{display:'flex', flexDirection:'column', alignItems:'center', gap:'0.5rem', marginBottom: '1.2rem'}}>
            <div className={styles.avatar} style={{marginBottom: 0}}>
              {getIniciales(nombre)}
            </div>
            <h1 className={styles.saludo} style={{margin:0, textAlign:'center'}}>Bienvenido/a, {nombre}</h1>
            <div className={styles.subheader} style={{justifyContent:'center'}}>
              Portal de Salud y Autogestión
              <span className={styles.fechaHoy}>{new Date().toLocaleDateString('es-AR')}</span>
            </div>
            <div style={{fontSize:'1.08rem', color:'#888', marginTop:4}}>Rol: {rol}</div>
          </div>
          {/* Aquí irá la gestión de usuarios y otras funciones administrativas */}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard; 