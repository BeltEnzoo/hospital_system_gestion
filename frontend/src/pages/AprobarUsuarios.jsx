import React, { useEffect, useState } from 'react';
import SidebarAdmin from '../components/SidebarAdmin';
import styles from './AprobarUsuarios.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const AprobarUsuarios = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [accion, setAccion] = useState('');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 700);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 700);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const fetchUsuarios = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/usuarios/pendientes`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setUsuarios(data);
      else setError(data.message || 'Error al cargar usuarios');
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsuarios(); }, []);

  const aprobar = async (id) => {
    setAccion('aprobando');
    const token = localStorage.getItem('token');
    await fetch(`${API}/usuarios/aprobar/${id}`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    setAccion('');
    fetchUsuarios();
  };

  const rechazar = async (id) => {
    setAccion('rechazando');
    const token = localStorage.getItem('token');
    await fetch(`${API}/usuarios/rechazar/${id}`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    setAccion('');
    fetchUsuarios();
  };

  return (
    <div className={styles.aprobarUsuariosContainer}>
      <SidebarAdmin />
      <main className={styles.mainAprobar}>
        <div className={styles.cardAprobar}>
          <h2 className={styles.tituloAprobar}>Usuarios pendientes de aprobación</h2>
          {loading ? <p>Cargando...</p> : error ? <p style={{ color: '#e11d48' }}>{error}</p> : (
            usuarios.length === 0 ? <p style={{ textAlign: 'center', color: '#888' }}>No hay usuarios pendientes.</p> : (
              isMobile ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {usuarios.map(u => (
                    <div key={u.id} className={styles.cardUsuarioMobile}>
                      <div><b>Nombre:</b> {u.nombre_completo}</div>
                      <div><b>DNI:</b> {u.dni}</div>
                      <div><b>Email:</b> {u.email}</div>
                      <div><b>Usuario:</b> {u.usuario}</div>
                      <div className={styles.accionesMobile}>
                        <button onClick={() => aprobar(u.id)} disabled={accion} className={styles.btnAprobar}>Aprobar</button>
                        <button onClick={() => rechazar(u.id)} disabled={accion} className={styles.btnRechazar}>Rechazar</button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '1.01rem', color: '#222' }}>
                  <thead>
                    <tr style={{ background: '#f4f6fb', color: '#222' }}>
                      <th style={{ padding: 8, borderRadius: 8, color: '#222' }}>Nombre</th>
                      <th style={{ padding: 8, color: '#222' }}>DNI</th>
                      <th style={{ padding: 8, color: '#222' }}>Email</th>
                      <th style={{ padding: 8, color: '#222' }}>Usuario</th>
                      <th style={{ padding: 8, color: '#222' }}>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usuarios.map(u => (
                      <tr key={u.id} style={{ borderBottom: '1px solid #f0f0f0', color: '#222' }}>
                        <td style={{ padding: 8, color: '#222' }}>{u.nombre_completo}</td>
                        <td style={{ padding: 8, color: '#222' }}>{u.dni}</td>
                        <td style={{ padding: 8, color: '#222' }}>{u.email}</td>
                        <td style={{ padding: 8, color: '#222' }}>{u.usuario}</td>
                        <td style={{ padding: 8 }}>
                          <button onClick={() => aprobar(u.id)} disabled={accion} className={styles.btnAprobar} style={{ marginRight: 8 }}>Aprobar</button>
                          <button onClick={() => rechazar(u.id)} disabled={accion} className={styles.btnRechazar}>Rechazar</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )
            )
          )}
        </div>
      </main>
    </div>
  );
};

export default AprobarUsuarios; 
