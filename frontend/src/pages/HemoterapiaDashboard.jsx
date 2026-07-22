import React from 'react';
import SidebarHemoterapia from '../components/SidebarHemoterapia';
import styles from '../styles/appLayout.module.css';

const HemoterapiaDashboard = () => {
  return (
    <div className={styles.container}>
      <SidebarHemoterapia />
      <div className={styles.mainContent}>
        <div className={styles.card}>
          <h2 className={styles.title}>Bienvenido/a al módulo de Hemoterapia</h2>
          <p style={{textAlign:'center', color:'#555', fontSize:'1.1rem'}}>Desde aquí podrás gestionar donantes, transfusiones y todo lo relacionado a hemoterapia.</p>
        </div>
      </div>
    </div>
  );
};

export default HemoterapiaDashboard; 