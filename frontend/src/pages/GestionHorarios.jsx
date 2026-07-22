import React from 'react';
import SidebarSistemas from '../components/SidebarSistemas';

const GestionHorarios = () => {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f4f6fb', width: '100%' }}>
      <SidebarSistemas />
      <main style={{
        flex: 1,
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '32px 4vw',
        boxSizing: 'border-box',
      }}>
        <div style={{
          width: '100%',
          maxWidth: 900, // Puedes ajustar el ancho
          background: '#fff',
          borderRadius: 18,
          boxShadow: '0 6px 32px #6c63ff22',
          padding: '40px 6vw 32px 6vw',
          margin: '0 auto',
        }}>
          <h2 style={{ textAlign: 'center', marginBottom: 24, color: '#6c63ff', fontWeight: 700 }}>Gestionar Horarios y Cupos</h2>
          {/* Aquí irá el contenido de la gestión de horarios y cupos */}
          <p style={{ textAlign: 'center' }}>Tablas de horarios, cupos, formularios, etc. irán aquí.</p>
        </div>
      </main>
    </div>
  );
};

export default GestionHorarios; 