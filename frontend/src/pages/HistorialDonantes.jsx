import React, { useEffect, useState } from 'react';
import SidebarHemoterapia from '../components/SidebarHemoterapia';
import styles from './DonantesHemoterapia.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const HistorialDonantes = () => {
  const [donantes, setDonantes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    fetchDonantes();
  }, []);

  const fetchDonantes = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/donantes`, { headers: { 'Authorization': `Bearer ${token}` } });
      const data = await res.json();
      setDonantes(data);
    } catch (err) {
      setError('Error al cargar donantes');
    } finally {
      setLoading(false);
    }
  };

  // Filtrar donantes por nombre o DNI
  const donantesFiltrados = donantes.filter(d => {
    const valor = (busqueda || '').toLowerCase();
    return (
      d.nombre_completo.toLowerCase().includes(valor) ||
      d.dni.toLowerCase().includes(valor)
    );
  });

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <SidebarHemoterapia />
      <main style={{ flex: 1, padding: '2rem', maxWidth: 1100, margin: '0 auto' }}>
        <h2 style={{ color: '#6a5acd', marginBottom: '1.5rem', textAlign: 'center' }}>Historial de Donantes</h2>
        <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', padding: '2rem', minHeight: 200 }}>
          <div style={{maxWidth:400,margin:'0 auto 1.5rem auto'}}>
            <input
              type="text"
              placeholder="Buscar por nombre o DNI..."
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
              style={{width:'100%',padding:'0.7rem',borderRadius:6,border:'1px solid #ccc',fontSize:'1rem'}}
              autoComplete="off"
            />
          </div>
          {loading ? (
            <p style={{textAlign:'center'}}>Cargando donantes...</p>
          ) : error ? (
            <p style={{color:'#d32f2f', textAlign:'center'}}>{error}</p>
          ) : donantesFiltrados.length === 0 ? (
            <p style={{color:'#888', textAlign:'center'}}>No hay donantes registrados.</p>
          ) : (
            <div style={{overflowX:'auto'}}>
              <table className={styles.tablaDonantes}>
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>DNI</th>
                    <th>Grupo</th>
                    <th>Teléfono</th>
                    <th>Email</th>
                    <th>Fecha nacimiento</th>
                    <th>Última donación</th>
                  </tr>
                </thead>
                <tbody>
                  {donantesFiltrados.map(d => (
                    <tr key={d.id}>
                      <td>{d.nombre_completo}</td>
                      <td>{d.dni}</td>
                      <td>{d.grupo_sanguineo}</td>
                      <td>{d.telefono}</td>
                      <td>{d.email}</td>
                      <td>{d.fecha_nacimiento ? d.fecha_nacimiento.slice(0,10) : ''}</td>
                      <td>{d.fecha_ultima_donacion ? d.fecha_ultima_donacion.slice(0,10) : ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default HistorialDonantes; 
