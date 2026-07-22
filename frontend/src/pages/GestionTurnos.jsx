import React, { useEffect, useState } from 'react';
import SidebarAdmin from '../components/SidebarAdmin';
import styles from './GestionTurnos.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const estados = [
  { value: '', label: 'Todos' },
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'aprobado', label: 'Aprobado' },
  { value: 'cancelado', label: 'Cancelado' },
  { value: 'asistio', label: 'Asistió' },
  { value: 'ausente', label: 'Ausente' },
];

const GestionTurnos = () => {
  const [turnos, setTurnos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({ fecha: '', estado: '', profesional_id: '' });
  const [accion, setAccion] = useState('');
  const [profesionales, setProfesionales] = useState([]);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 700);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 700);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const fetchProfesionales = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/profesionales`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setProfesionales(data);
    } catch (err) {
      console.error('Error al cargar profesionales:', err);
    }
  };

  const fetchTurnos = async (filtros = {}) => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      if (filtros.fecha) params.append('fecha', filtros.fecha);
      if (filtros.estado) params.append('estado', filtros.estado);
      if (filtros.profesional_id) params.append('profesional_id', filtros.profesional_id);
      const res = await fetch(`${API}/turnos/admin?${params.toString()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setTurnos(data);
      else setError(data.message || 'Error al cargar turnos');
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    fetchTurnos();
    fetchProfesionales();
  }, []);

  const handleFiltroChange = (e) => {
    setFiltros({ ...filtros, [e.target.name]: e.target.value });
  };

  const handleFiltrar = (e) => {
    e.preventDefault();
    fetchTurnos(filtros);
  };

  const imprimirListado = () => {
    const turnosFiltrados = turnos.filter(t => 
      (!filtros.fecha || t.dia === filtros.fecha) &&
      (!filtros.estado || t.estado === filtros.estado) &&
      (!filtros.profesional_id || t.profesional_id === parseInt(filtros.profesional_id))
    );

    const ventanaImpresion = window.open('', '_blank');
    ventanaImpresion.document.write(`
      <html>
        <head>
          <title>Listado de Turnos</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f5f5f5; }
            h1 { text-align: center; }
            @media print {
              button { display: none; }
            }
          </style>
        </head>
        <body>
          <h1>Listado de Turnos</h1>
          <p>Fecha: ${filtros.fecha || 'Todas'}</p>
          <p>Profesional: ${filtros.profesional_id ? profesionales.find(p => p.id === parseInt(filtros.profesional_id))?.nombre_completo : 'Todos'}</p>
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Hora</th>
                <th>Estado</th>
                <th>Especialidad</th>
                <th>Médico</th>
                <th>Paciente</th>
              </tr>
            </thead>
            <tbody>
              ${turnosFiltrados.map(t => `
                <tr>
                  <td>${t.dia}</td>
                  <td>${t.hora}</td>
                  <td>${t.estado}</td>
                  <td>${t.especialidad}</td>
                  <td>${t.medico}</td>
                  <td>${t.paciente}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <button onclick="window.print()" style="margin-top: 20px; padding: 10px 20px;">Imprimir</button>
        </body>
      </html>
    `);
    ventanaImpresion.document.close();
  };

  const marcarAsistio = async (id) => {
    setAccion('asistio');
    const token = localStorage.getItem('token');
    await fetch(`${API}/turnos/${id}/asistio`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    setAccion('');
    fetchTurnos(filtros);
  };

  const marcarAusente = async (id) => {
    setAccion('ausente');
    const token = localStorage.getItem('token');
    await fetch(`${API}/turnos/${id}/ausente`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    setAccion('');
    fetchTurnos(filtros);
  };

  const cancelarTurno = async (id) => {
    setAccion('cancelar');
    const token = localStorage.getItem('token');
    await fetch(`${API}/turnos/${id}/cancelar`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    setAccion('');
    fetchTurnos(filtros);
  };

  return (
    <div className={styles.container}>
      <SidebarAdmin />
      <main className={styles.main}>
        <div className={styles.card}>
          <h2 className={styles.title}>Gestión de turnos</h2>
          <form onSubmit={handleFiltrar} className={styles.filtros}>
            <div className={styles.filtrosCampos}>
              <div className={styles.filtroItem}>
                <label className={styles.filtroLabel}>Fecha</label>
                <input type="date" name="fecha" value={filtros.fecha} onChange={handleFiltroChange} className={styles.input} />
              </div>
              <div className={styles.filtroItem}>
                <label className={styles.filtroLabel}>Estado</label>
                <select name="estado" value={filtros.estado} onChange={handleFiltroChange} className={styles.select}>
                  {estados.map(e => <option key={e.value} value={e.value}>{e.label}</option>)}
                </select>
              </div>
              <div className={styles.filtroItem}>
                <label className={styles.filtroLabel}>Profesional</label>
                <select name="profesional_id" value={filtros.profesional_id} onChange={handleFiltroChange} className={styles.select}>
                  <option value="">Todos</option>
                  {profesionales.map(p => (
                    <option key={p.id} value={p.id}>{p.nombre}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className={styles.filtrosBotones}>
              <button type="submit" className={styles.btnFiltrar}>Filtrar</button>
              <button type="button" onClick={imprimirListado} className={styles.btnImprimir}>Imprimir Listado</button>
            </div>
          </form>
          {loading ? <p>Cargando...</p> : error ? <p className={styles.error}>{error}</p> : (
            turnos.length === 0 ? <p className={styles.mensaje}>No hay turnos para mostrar.</p> : (
              isMobile ? (
                <div className={styles.turnosMobileList}>
                  {turnos.map(t => (
                    <div key={t.id} className={styles.turnoMobileCard}>
                      <div><b>Fecha:</b> {t.dia}</div>
                      <div><b>Hora:</b> {t.hora}</div>
                      <div><b>Estado:</b> {t.estado}</div>
                      <div><b>Especialidad:</b> {t.especialidad}</div>
                      <div><b>Médico:</b> {t.medico}</div>
                      <div><b>Paciente:</b> {t.paciente}</div>
                      <div className={styles.turnoMobileAcciones}>
                        <button
                          onClick={() => marcarAsistio(t.id)}
                          disabled={accion || t.estado !== 'pendiente'}
                          className={styles.btnAsistioMobile}
                        >Asistió</button>
                        <button
                          onClick={() => marcarAusente(t.id)}
                          disabled={accion || t.estado !== 'pendiente'}
                          className={styles.btnAusenteMobile}
                        >Ausente</button>
                        <button
                          onClick={() => cancelarTurno(t.id)}
                          disabled={accion || t.estado !== 'pendiente'}
                          className={styles.btnCancelarMobile}
                        >Cancelar</button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <table className={styles.tabla}>
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Hora</th>
                      <th>Estado</th>
                      <th>Especialidad</th>
                      <th>Médico</th>
                      <th>Paciente</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {turnos.map(t => (
                      <tr key={t.id}>
                        <td>{t.dia}</td>
                        <td>{t.hora}</td>
                        <td>{t.estado}</td>
                        <td>{t.especialidad}</td>
                        <td>{t.medico}</td>
                        <td>{t.paciente}</td>
                        <td>
                          <button
                            onClick={() => marcarAsistio(t.id)}
                            disabled={accion || t.estado !== 'pendiente'}
                            style={{ background: '#22c55e', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 12px', marginRight: 6, fontWeight: 600, cursor: t.estado === 'pendiente' ? 'pointer' : 'not-allowed', opacity: t.estado === 'pendiente' ? 1 : 0.5 }}
                          >Asistió</button>
                          <button
                            onClick={() => marcarAusente(t.id)}
                            disabled={accion || t.estado !== 'pendiente'}
                            style={{ background: '#f59e42', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 12px', marginRight: 6, fontWeight: 600, cursor: t.estado === 'pendiente' ? 'pointer' : 'not-allowed', opacity: t.estado === 'pendiente' ? 1 : 0.5 }}
                          >Ausente</button>
                          <button
                            onClick={() => cancelarTurno(t.id)}
                            disabled={accion || t.estado !== 'pendiente'}
                            style={{ background: '#ef4444', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 12px', fontWeight: 600, cursor: t.estado === 'pendiente' ? 'pointer' : 'not-allowed', opacity: t.estado === 'pendiente' ? 1 : 0.5 }}
                          >Cancelar</button>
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

export default GestionTurnos; 
