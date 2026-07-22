import React, { useState, useEffect } from 'react';
import SidebarEstadistica from '../components/SidebarEstadistica';
import styles from './DashboardMaternidad.module.css';

const EstadisticasObitos = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    fecha_desde: '',
    fecha_hasta: '',
    modulo: 'todos', // 'todos', 'internacion', 'uti', 'guardia', 'maternidad'
  });

  const [datos, setDatos] = useState({
    total: 0,
    internacion: 0,
    uti: 0,
    guardia: 0,
    maternidad: 0,
  });

  const [detalles, setDetalles] = useState([]);

  useEffect(() => {
    cargarDatos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtros]);

  const cargarDatos = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

      // Construir querystring
      const params = [];
      if (filtros.fecha_desde) params.push(`fecha_desde=${filtros.fecha_desde}`);
      if (filtros.fecha_hasta) params.push(`fecha_hasta=${filtros.fecha_hasta}`);
      if (filtros.modulo && filtros.modulo !== 'todos') {
        params.push(`modulo=${filtros.modulo}`);
      }
      const qs = params.length ? `?${params.join('&')}` : '';

      // Obtener fallecimientos
      const obitosResp = await fetch(`${API}/estadisticas/obitos${qs}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (obitosResp.ok) {
        const data = await obitosResp.json();
        setDatos({
          total: data.total || 0,
          internacion: data.internacion || 0,
          uti: data.uti || 0,
          guardia: data.guardia || 0,
          maternidad: data.maternidad || 0,
        });
        setDetalles(data.detalles || []);
      } else {
        const errorText = await obitosResp.text();
        console.error('Error al obtener óbitos:', obitosResp.status, errorText);
        setError('Error al cargar datos de óbitos');
      }
    } catch (err) {
      console.error('Error al cargar óbitos:', err);
      setError('Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleFiltroChange = (e) => {
    const { name, value } = e.target;
    setFiltros((prev) => ({ ...prev, [name]: value }));
  };

  const limpiarFiltros = () => {
    setFiltros({
      fecha_desde: '',
      fecha_hasta: '',
      modulo: 'todos',
    });
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return 'N/A';
    const date = new Date(fecha);
    return date.toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getModuloColor = (modulo) => {
    const colores = {
      internacion: '#3498db',
      uti: '#e74c3c',
      guardia: '#f39c12',
      maternidad: '#e91e63',
    };
    return colores[modulo] || '#95a5a6';
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <SidebarEstadistica />
      <div className={styles.container} style={{ flex: 1, padding: '30px', background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <div style={{ marginBottom: '30px' }}>
            <h1 style={{ color: 'white', fontSize: '2.5rem', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '15px' }}>
              ⚠️ Estadísticas de Óbitos
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '1.1rem' }}>
              Registro y análisis de fallecimientos en el hospital
            </p>
          </div>

          {/* Filtros */}
          <div style={{ background: 'rgba(255,255,255,0.95)', padding: '25px', borderRadius: '15px', marginBottom: '30px', boxShadow: '0 8px 25px rgba(0,0,0,0.1)' }}>
            <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>Filtros</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '15px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', color: '#555', fontWeight: '500' }}>
                  Fecha Desde:
                </label>
                <input
                  type="date"
                  name="fecha_desde"
                  value={filtros.fecha_desde}
                  onChange={handleFiltroChange}
                  style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '8px', fontSize: '1rem' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', color: '#555', fontWeight: '500' }}>
                  Fecha Hasta:
                </label>
                <input
                  type="date"
                  name="fecha_hasta"
                  value={filtros.fecha_hasta}
                  onChange={handleFiltroChange}
                  style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '8px', fontSize: '1rem' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', color: '#555', fontWeight: '500' }}>
                  Módulo:
                </label>
                <select
                  name="modulo"
                  value={filtros.modulo}
                  onChange={handleFiltroChange}
                  style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '8px', fontSize: '1rem' }}
                >
                  <option value="todos">Todos</option>
                  <option value="internacion">Internación</option>
                  <option value="uti">UTI</option>
                  <option value="guardia">Guardia</option>
                  <option value="maternidad">Maternidad</option>
                </select>
              </div>
            </div>
            <button
              onClick={limpiarFiltros}
              style={{
                padding: '10px 20px',
                background: '#95a5a6',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: '500',
              }}
            >
              Limpiar filtros
            </button>
          </div>

          {error && (
            <div style={{ background: '#e74c3c', color: 'white', padding: '15px', borderRadius: '10px', marginBottom: '20px' }}>
              {error}
            </div>
          )}

          {loading ? (
            <div style={{ textAlign: 'center', padding: '50px', color: 'white' }}>
              <div style={{ fontSize: '2rem' }}>⏳</div>
              <p>Cargando datos...</p>
            </div>
          ) : (
            <>
              {/* Cards de estadísticas */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '30px' }}>
                <div className={styles.estadisticaCardStats}>
                  <div className={styles.estadisticaIconStats}>⚠️</div>
                  <div className={styles.estadisticaContent}>
                    <h3>{datos.total}</h3>
                    <p>Total de Óbitos</p>
                  </div>
                </div>

                <div className={styles.estadisticaCardStats}>
                  <div className={styles.estadisticaIconStats} style={{ background: 'linear-gradient(135deg, #3498db, #2980b9)' }}>🏥</div>
                  <div className={styles.estadisticaContent}>
                    <h3>{datos.internacion}</h3>
                    <p>Óbitos en Internación</p>
                  </div>
                </div>

                <div className={styles.estadisticaCardStats}>
                  <div className={styles.estadisticaIconStats} style={{ background: 'linear-gradient(135deg, #e74c3c, #c0392b)' }}>💉</div>
                  <div className={styles.estadisticaContent}>
                    <h3>{datos.uti}</h3>
                    <p>Óbitos en UTI</p>
                  </div>
                </div>

                <div className={styles.estadisticaCardStats}>
                  <div className={styles.estadisticaIconStats} style={{ background: 'linear-gradient(135deg, #f39c12, #e67e22)' }}>🚑</div>
                  <div className={styles.estadisticaContent}>
                    <h3>{datos.guardia}</h3>
                    <p>Óbitos en Guardia</p>
                  </div>
                </div>

                <div className={styles.estadisticaCardStats}>
                  <div className={styles.estadisticaIconStats} style={{ background: 'linear-gradient(135deg, #e91e63, #c2185b)' }}>👶</div>
                  <div className={styles.estadisticaContent}>
                    <h3>{datos.maternidad}</h3>
                    <p>Óbitos en Maternidad</p>
                  </div>
                </div>
              </div>

              {/* Tabla de detalles */}
              <div style={{ background: 'rgba(255,255,255,0.95)', padding: '25px', borderRadius: '15px', boxShadow: '0 8px 25px rgba(0,0,0,0.1)' }}>
                <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>Detalle de Óbitos</h3>
                {detalles.length === 0 ? (
                  <p style={{ textAlign: 'center', padding: '40px', color: '#7f8c8d' }}>No se encontraron registros de óbitos para los filtros seleccionados.</p>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ background: '#ecf0f1', borderBottom: '2px solid #bdc3c7' }}>
                          <th style={{ padding: '12px', textAlign: 'left', color: '#2c3e50', fontWeight: '600' }}>Fecha</th>
                          <th style={{ padding: '12px', textAlign: 'left', color: '#2c3e50', fontWeight: '600' }}>Paciente</th>
                          <th style={{ padding: '12px', textAlign: 'left', color: '#2c3e50', fontWeight: '600' }}>DNI</th>
                          <th style={{ padding: '12px', textAlign: 'left', color: '#2c3e50', fontWeight: '600' }}>Módulo</th>
                          <th style={{ padding: '12px', textAlign: 'left', color: '#2c3e50', fontWeight: '600' }}>Detalle</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detalles.map((obito, index) => (
                          <tr key={index} style={{ borderBottom: '1px solid #ecf0f1' }}>
                            <td style={{ padding: '12px', color: '#34495e' }}>{formatearFecha(obito.fecha)}</td>
                            <td style={{ padding: '12px', color: '#34495e', fontWeight: '500' }}>{obito.paciente_nombre || 'N/A'}</td>
                            <td style={{ padding: '12px', color: '#34495e' }}>{obito.paciente_dni || 'N/A'}</td>
                            <td style={{ padding: '12px' }}>
                              <span
                                style={{
                                  padding: '5px 12px',
                                  borderRadius: '20px',
                                  color: 'white',
                                  background: getModuloColor(obito.modulo),
                                  fontSize: '0.85rem',
                                  fontWeight: '500',
                                  textTransform: 'capitalize',
                                }}
                              >
                                {obito.modulo}
                              </span>
                            </td>
                            <td style={{ padding: '12px', color: '#7f8c8d', fontSize: '0.9rem' }}>{obito.detalle || '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default EstadisticasObitos;



