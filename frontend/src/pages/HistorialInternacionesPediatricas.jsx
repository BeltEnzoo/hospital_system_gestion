import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import SidebarMaternidad from '../components/SidebarMaternidad';
import styles from './PartosActivos.module.css';

const HistorialInternacionesPediatricas = () => {
  const navigate = useNavigate();
  const [internaciones, setInternaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    fecha_desde: '',
    fecha_hasta: '',
    estado: ''
  });

  useEffect(() => {
    cargarInternaciones();
  }, [filtros]);

  const cargarInternaciones = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      
      let url = '/api/maternidad/internaciones-pediatricas?';
      const params = [];
      
      if (filtros.fecha_desde) {
        params.push(`fecha_desde=${filtros.fecha_desde}`);
      }
      if (filtros.fecha_hasta) {
        params.push(`fecha_hasta=${filtros.fecha_hasta}`);
      }
      if (filtros.estado) {
        params.push(`estado=${filtros.estado}`);
      }
      
      url += params.join('&');
      
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (response.ok) {
        setInternaciones(data.data || []);
      } else {
        setError(data.message || 'Error al cargar historial');
      }
    } catch (err) {
      console.error('Error al cargar historial:', err);
      setError('Error al conectar con el servidor.');
    } finally {
      setLoading(false);
    }
  };

  const calcularEdad = (fechaNacimiento) => {
    if (!fechaNacimiento) return 'N/A';
    const hoy = new Date();
    const nacimiento = new Date(fechaNacimiento);
    let años = hoy.getFullYear() - nacimiento.getFullYear();
    let meses = hoy.getMonth() - nacimiento.getMonth();
    
    if (meses < 0) {
      años--;
      meses += 12;
    }
    
    if (años > 0) {
      return `${años} año${años > 1 ? 's' : ''}`;
    } else {
      return `${meses} mes${meses > 1 ? 'es' : ''}`;
    }
  };

  const calcularDiasInternacion = (fechaIngreso, fechaEgreso) => {
    if (!fechaEgreso) {
      const hoy = new Date();
      const ingreso = new Date(fechaIngreso);
      const diff = Math.floor((hoy - ingreso) / (1000 * 60 * 60 * 24));
      return diff;
    }
    const ingreso = new Date(fechaIngreso);
    const egreso = new Date(fechaEgreso);
    const diff = Math.floor((egreso - ingreso) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const handleFiltroChange = (e) => {
    const { name, value } = e.target;
    setFiltros(prev => ({ ...prev, [name]: value }));
  };

  const limpiarFiltros = () => {
    setFiltros({
      fecha_desde: '',
      fecha_hasta: '',
      estado: ''
    });
  };

  if (loading) {
    return (
      <div style={{ display: 'flex' }}>
        <SidebarMaternidad />
        <div className={styles.container}>
          <div className={styles.loading}>
            <div className={styles.spinner}></div>
            <p>Cargando historial...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex' }}>
      <SidebarMaternidad />
      <main className={styles.container}>
        <div className={styles.header}>
          <h1>📊 Historial de Internaciones Pediátricas</h1>
          <p>Historial completo de internaciones pediátricas.</p>
        </div>

        {/* Filtros */}
        <div style={{ 
          background: 'rgba(255, 255, 255, 0.95)', 
          borderRadius: '15px', 
          padding: '20px', 
          marginBottom: '20px',
          border: '1px solid rgba(255, 255, 255, 0.3)'
        }}>
          <h3 style={{ marginTop: 0, marginBottom: '15px', color: '#2c3e50' }}>Filtros</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 600 }}>Fecha Desde:</label>
              <input
                type="date"
                name="fecha_desde"
                value={filtros.fecha_desde}
                onChange={handleFiltroChange}
                style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid #ddd' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 600 }}>Fecha Hasta:</label>
              <input
                type="date"
                name="fecha_hasta"
                value={filtros.fecha_hasta}
                onChange={handleFiltroChange}
                style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid #ddd' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 600 }}>Estado:</label>
              <select
                name="estado"
                value={filtros.estado}
                onChange={handleFiltroChange}
                style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid #ddd' }}
              >
                <option value="">Todos</option>
                <option value="activa">Activa</option>
                <option value="alta">Alta</option>
                <option value="transferida">Transferida</option>
                <option value="fallecido">Fallecido</option>
              </select>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button
                onClick={limpiarFiltros}
                style={{
                  padding: '8px 20px',
                  background: '#95a5a6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontWeight: 600
                }}
              >
                Limpiar Filtros
              </button>
            </div>
          </div>
        </div>

        {error && <div className={styles.alertError}>{error}</div>}

        {internaciones.length === 0 ? (
          <div className={styles.noData}>
            <p>No se encontraron internaciones con los filtros seleccionados.</p>
          </div>
        ) : (
          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Paciente</th>
                  <th>DNI</th>
                  <th>Edad</th>
                  <th>Cama</th>
                  <th>Fecha Ingreso</th>
                  <th>Fecha Egreso</th>
                  <th>Días</th>
                  <th>Médico</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {internaciones.map(internacion => (
                  <tr key={internacion.id}>
                    <td>{internacion.paciente_nombre}</td>
                    <td>{internacion.paciente_dni}</td>
                    <td>{calcularEdad(internacion.paciente_fecha_nacimiento)}</td>
                    <td>{internacion.numero_cama || 'Sin asignar'}</td>
                    <td>{new Date(internacion.fecha_ingreso).toLocaleString('es-AR')}</td>
                    <td>{internacion.fecha_egreso ? new Date(internacion.fecha_egreso).toLocaleString('es-AR') : '-'}</td>
                    <td>{calcularDiasInternacion(internacion.fecha_ingreso, internacion.fecha_egreso)} días</td>
                    <td>{internacion.medico_nombre || 'N/A'}</td>
                    <td>
                      <span style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        background: internacion.estado === 'activa' ? '#e8f5e9' : 
                                   internacion.estado === 'alta' ? '#e3f2fd' :
                                   internacion.estado === 'transferida' ? '#fff3e0' : '#ffebee',
                        color: internacion.estado === 'activa' ? '#2e7d32' :
                              internacion.estado === 'alta' ? '#1976d2' :
                              internacion.estado === 'transferida' ? '#f57c00' : '#c62828'
                      }}>
                        {internacion.estado.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => navigate(`/maternidad/internaciones-pediatricas/${internacion.id}`)}
                        className={styles.btnVer}
                      >
                        Ver
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
};

export default HistorialInternacionesPediatricas;

