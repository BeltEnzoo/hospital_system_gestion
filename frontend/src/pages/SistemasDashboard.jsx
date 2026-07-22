import React from 'react';
import SidebarSistemas from '../components/SidebarSistemas'; // Sidebar específico para Sistemas

const nombre = localStorage.getItem('nombre_completo');
const rol = localStorage.getItem('rol');

const SistemasDashboard = () => {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f4f6fb', width: '100%' }}>
      {/* Sidebar específico para sistemas */}
      <SidebarSistemas /> 
      <main style={{
        flex: 1,
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 4vw',
        boxSizing: 'border-box',
      }}>
        <div style={{
          width: '100%',
          maxWidth: 700, // Puedes ajustar el ancho
          minWidth: 260,
          background: '#fff',
          borderRadius: 18,
          boxShadow: '0 6px 32px #6c63ff22',
          padding: '40px 6vw 32px 6vw',
          margin: '0 auto',
          transition: 'max-width 0.2s',
        }}>
          <h2 style={{ textAlign: 'center', marginBottom: 24, color: '#6c63ff', fontWeight: 700 }}>Panel de Sistemas</h2>
          <p style={{ textAlign: 'center', fontSize: '1.18rem', marginBottom: 0 }}>
            Bienvenido/a, <b>{nombre}</b>
          </p>
          <p style={{ textAlign: 'center', color: '#888', fontSize: '1.02rem', marginTop: 8 }}>
            Rol: {rol}
          </p>
          {/* Aquí irán las funcionalidades específicas de sistemas (gestión de profesionales, etc.) */}
          <div style={{ marginTop: 30, textAlign: 'center' }}>
            <p>Funcionalidades de Sistemas irán aquí.</p>
            {/* Ejemplo: Botones para gestionar profesionales, especialidades, etc. */}
          </div>
        </div>
      </main>
    </div>
  );
};

export default SistemasDashboard; 