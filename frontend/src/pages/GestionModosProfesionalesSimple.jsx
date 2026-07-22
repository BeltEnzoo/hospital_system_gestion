import React from 'react';

const GestionModosProfesionalesSimple = () => {
  console.log('🚀 COMPONENTE SIMPLE INICIADO');
  
  return (
    <div style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      minHeight: '100vh',
      padding: '20px',
      color: 'white'
    }}>
      <h1 style={{fontSize: '3rem', textAlign: 'center', marginBottom: '30px'}}>
        🎭 Gestión de Modos de Trabajo
      </h1>
      
      <div style={{
        background: 'rgba(255,255,255,0.2)',
        padding: '30px',
        borderRadius: '15px',
        textAlign: 'center'
      }}>
        <h2>✅ COMPONENTE FUNCIONANDO PERFECTAMENTE</h2>
        <p style={{fontSize: '1.2rem'}}>
          Si ves esto, el problema está en el componente complejo original.
        </p>
        
        <div style={{
          background: 'white',
          color: 'black',
          padding: '20px',
          borderRadius: '10px',
          margin: '20px 0'
        }}>
          <h3>📊 Datos de prueba:</h3>
          <p>• 3 Profesionales médicos</p>
          <p>• 10 CAPS disponibles</p>
          <p>• Sistema funcionando</p>
        </div>
        
        <button style={{
          background: '#4CAF50',
          color: 'white',
          padding: '15px 30px',
          border: 'none',
          borderRadius: '25px',
          fontSize: '1.1rem',
          cursor: 'pointer',
          marginTop: '20px'
        }}>
          🚀 ¡Sistema Listo!
        </button>
      </div>
    </div>
  );
};

export default GestionModosProfesionalesSimple;

