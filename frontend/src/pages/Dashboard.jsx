import React, { useState, useEffect } from 'react';
import styles from './Dashboard.module.css';
import { useNavigate } from 'react-router-dom';
// Eliminó la importación del logo

const Dashboard = () => {
  const [userData, setUserData] = useState(null);
  const [turnos, setTurnos] = useState([]);
  const [mostrarTodos, setMostrarTodos] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 600);
  const navigate = useNavigate();

  useEffect(() => {
    // Cargar datos del usuario
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${import.meta.env.VITE_API_URL}/usuarios/perfil`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();
        setUserData(data);
      } catch (error) {
        console.error('Error al cargar datos del usuario:', error);
      }
    };
    // Cargar turnos del usuario
    const fetchTurnos = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${import.meta.env.VITE_API_URL}/turnos/mis-turnos`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();
        setTurnos(data);
      } catch (error) {
        console.error('Error al cargar turnos:', error);
      }
    };
    fetchUserData();
    fetchTurnos();
  }, []);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 600);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Función para cancelar turno
  const cancelarTurno = async (turnoId) => {
    if (!window.confirm('¿Seguro que deseas cancelar este turno?')) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/turnos/${turnoId}/cancelar`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setTurnos(turnos => turnos.map(t => t.id === turnoId ? { ...t, estado: 'cancelado' } : t));
      } else {
        alert(data.message || 'No se pudo cancelar el turno');
      }
    } catch (error) {
      alert('Error al cancelar el turno');
    }
  };

  return (
    <div className={styles.dashboard}>
      <header className={styles.header}>
        <div style={{display:'flex', flexDirection:'column', alignItems:'flex-start', gap:'0.2rem'}}>
          <div style={{display:'flex', alignItems:'center', gap:'1rem'}}>
            <div className={styles.avatar}>
              {userData?.nombre_completo
                ? userData.nombre_completo.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2)
                : 'U'}
            </div>
            <h1 className={styles.saludo}>Bienvenido, {userData?.nombre_completo || 'Usuario'}</h1>
          </div>
          <div className={styles.subheader}>
            Portal de Salud y Autogestión
            <span className={styles.fechaHoy}>{new Date().toLocaleDateString('es-AR')}</span>
          </div>
        </div>
        <div style={{display:'flex', gap:'1rem', alignItems:'center'}}>
          <button onClick={() => navigate('/solicitar-turno')} className={styles.solicitarBtnHeader}>
            Solicitar Turno
          </button>
          <button onClick={() => {
            localStorage.removeItem('token');
            window.location.href = '/';
          }}>
            Cerrar Sesión
          </button>
        </div>
      </header>

      <main className={styles.main}>
        <section className={styles.turnosFull}>
          <h2 className={styles.cardTitle}>Mis Turnos</h2>
          <div style={{width:'100%'}}>
            {isMobile ? (
              <div style={{display:'flex', flexDirection:'column', gap:'1rem'}}>
                {(mostrarTodos ? turnos : turnos.slice(-2)).map(turno => (
                  <div key={turno.id} className={styles.turnoCardMobile}>
                    <div><b>Fecha:</b> {new Date(turno.dia).toLocaleDateString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires' })}</div>
                    <div><b>Especialidad:</b> {turno.especialidad}</div>
                    <div><b>Médico:</b> {turno.medico}</div>
                    <div><b>Estado:</b> <span style={{textTransform:'capitalize'}}>{turno.estado}</span></div>
                    <div style={{marginTop:8}}>
                      <button
                        className={styles.cancelarBtn}
                        onClick={() => cancelarTurno(turno.id)}
                        disabled={turno.estado !== 'pendiente'}
                        style={{width:'100%'}}
                      >
                        {turno.estado === 'cancelado'
                          ? 'Turno Cancelado'
                          : turno.estado === 'ausente'
                            ? 'Ausente'
                            : 'Cancelar turno'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{width:'100%', overflowX:'auto'}}>
                <table className={styles.tablaDonantes}>
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Especialidad</th>
                      <th>Médico</th>
                      <th>Estado</th>
                      <th>Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {turnos.length === 0 ? (
                      <tr><td colSpan={5} className={styles.noTurnosMsg}>No tienes turnos programados</td></tr>
                    ) : (
                      (mostrarTodos ? turnos : turnos.slice(-2)).map(turno => (
                        <tr key={turno.id}>
                          <td>{new Date(turno.dia).toLocaleDateString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires' })}</td>
                          <td>{turno.especialidad}</td>
                          <td>{turno.medico}</td>
                          <td style={{textTransform:'capitalize'}}>{turno.estado}</td>
                          <td>
                            <button
                              className={styles.cancelarBtn}
                              onClick={() => cancelarTurno(turno.id)}
                              disabled={turno.estado !== 'pendiente'}
                            >
                              {turno.estado === 'cancelado'
                                ? 'Turno Cancelado'
                                : turno.estado === 'ausente'
                                  ? 'Ausente'
                                  : 'Cancelar turno'}
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <button className={styles.verTodosBtn} onClick={() => setMostrarTodos(m => !m)}>
            {mostrarTodos ? 'Ver menos turnos' : 'Ver todos los turnos'}
          </button>
        </section>
      </main>
      <footer className={styles.footer}>
        © {new Date().getFullYear()} Hospital Eva Perón |
        <a href="mailto:soporte@hospital.com" className={styles.footerLink}>Contacto</a>
      </footer>
    </div>
  );
};

export default Dashboard; 
