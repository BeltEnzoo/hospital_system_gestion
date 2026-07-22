import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SidebarSistemas from '../components/SidebarSistemas';
import styles from './GestionModosProfesionales.module.css';

const GestionModosProfesionales = () => {
  console.log('🚀 COMPONENTE INICIADO - GestionModosProfesionales');
  
  const [profesionales, setProfesionales] = useState([]);
  const [caps, setCaps] = useState([]);
  const [modosProfesionales, setModosProfesionales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtros, setFiltros] = useState({
    busqueda: '',
    rol: 'todos',
    modo: 'todos'
  });
  const [modalAbierto, setModalAbierto] = useState(false);
  const [profesionalSeleccionado, setProfesionalSeleccionado] = useState(null);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      // Cargar profesionales
      const profesionalesResponse = await fetch('/api/profesionales', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (profesionalesResponse.ok) {
        const profesionalesData = await profesionalesResponse.json();
        setProfesionales(profesionalesData || []);
      }

      // Cargar CAPS
      const capsResponse = await fetch('/api/caps', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (capsResponse.ok) {
        const capsData = await capsResponse.json();
        setCaps(capsData.data || []);
      }

      // Cargar profesionales con modos desde la API de sistemas
      const modosResponse = await fetch('/api/sistemas/profesionales-con-modos', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (modosResponse.ok) {
        const modosData = await modosResponse.json();
        setModosProfesionales(modosData.data || []);
      } else {
        console.error('Error al cargar profesionales con modos:', modosResponse.status);
      }

    } catch (error) {
      console.error('Error al cargar datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const asignarModo = async (profesionalId, modo, capsId = null) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/sistemas/profesional/asignar-modo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          profesional_id: profesionalId,
          modo: modo,
          caps_id: capsId
        })
      });

      if (response.ok) {
        alert('Modo asignado exitosamente');
        cargarDatos(); // Recargar datos
      } else {
        const error = await response.json();
        console.error('Error al asignar modo:', error);
        alert(error.message || 'Error al asignar modo');
      }
    } catch (error) {
      console.error('Error al asignar modo:', error);
      alert('Error al asignar modo');
    }
  };

  const desasignarModo = async (profesionalId, modo, capsId = null) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/sistemas/profesional/desasignar-modo', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          profesional_id: profesionalId,
          modo: modo,
          caps_id: capsId
        })
      });

      if (response.ok) {
        alert('Modo desasignado exitosamente');
        cargarDatos(); // Recargar datos
      } else {
        const error = await response.json();
        alert(error.message || 'Error al desasignar modo');
      }
    } catch (error) {
      console.error('Error al desasignar modo:', error);
      alert('Error al desasignar modo');
    }
  };

  const abrirModalModos = (profesional) => {
    setProfesionalSeleccionado(profesional);
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setProfesionalSeleccionado(null);
  };

  const profesionalesFiltrados = modosProfesionales.filter(profesional => {
    const cumpleBusqueda = profesional.nombre_completo.toLowerCase().includes(filtros.busqueda.toLowerCase());
    const cumpleRol = filtros.rol === 'todos' || profesional.rol === filtros.rol;
    
    return cumpleBusqueda && cumpleRol;
  });

  console.log('🔍 Datos cargados:', { 
    modosProfesionales, 
    profesionalesFiltrados, 
    caps,
    filtros 
  });

  const tieneModoHospital = (profesional) => {
    return profesional.modos.some(modo => modo.modo === 'hospital');
  };

  const tieneModoCaps = (profesional) => {
    return profesional.modos.some(modo => modo.modo === 'caps');
  };

  const getModosCaps = (profesional) => {
    return profesional.modos.filter(modo => modo.modo === 'caps');
  };

  if (loading) {
    return (
      <SidebarSistemas>
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          <p>Cargando profesionales...</p>
        </div>
      </SidebarSistemas>
    );
  }

  console.log('🔍 Estado actual:', { loading, profesionales: profesionalesFiltrados.length, modosProfesionales: modosProfesionales.length });

  return (
    <div style={{display: 'flex', minHeight: '100vh', background: '#f8f9fa'}}>
      <SidebarSistemas />
      <div style={{
        background: '#f8f9fa', 
        minHeight: '100vh', 
        padding: '30px', 
        flex: 1, 
        maxWidth: 'calc(100vw - 250px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
      }}>
        {/* Header Mejorado */}
        <div style={{
          background: 'white',
          padding: '30px',
          borderRadius: '15px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          marginBottom: '30px',
          textAlign: 'center',
          width: '100%',
          maxWidth: '1000px'
        }}>
          <h1 style={{
            fontSize: '2.2rem',
            margin: '0 0 15px 0',
            color: '#2c3e50',
            fontWeight: '700'
          }}>
            🎭 Gestión de Modos de Trabajo
          </h1>
          <p style={{
            fontSize: '1.1rem',
            margin: '0',
            color: '#7f8c8d',
            maxWidth: '600px',
            margin: '0 auto'
          }}>
            Configura dónde pueden trabajar los profesionales médicos
          </p>
        </div>

        {/* Buscador */}
        <div style={{
          background: 'white',
          padding: '25px',
          borderRadius: '15px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          marginBottom: '25px',
          width: '100%',
          maxWidth: '1000px'
        }}>
          <h3 style={{
            color: '#2c3e50',
            margin: '0 0 15px 0',
            fontSize: '1.3rem',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            🔍 Buscar Profesionales
          </h3>
          
          <div style={{display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap'}}>
            <input
              type="text"
              placeholder="Nombre del profesional..."
              value={filtros.busqueda}
              onChange={(e) => setFiltros({...filtros, busqueda: e.target.value})}
              style={{
                flex: '1',
                minWidth: '200px',
                padding: '12px 16px',
                border: '2px solid #e9ecef',
                borderRadius: '8px',
                fontSize: '1rem',
                transition: 'border-color 0.3s ease',
                outline: 'none'
              }}
              onFocus={(e) => e.target.style.borderColor = '#3498db'}
              onBlur={(e) => e.target.style.borderColor = '#e9ecef'}
            />
            
            <select
              value={filtros.rol}
              onChange={(e) => setFiltros({...filtros, rol: e.target.value})}
              style={{
                padding: '12px 16px',
                border: '2px solid #e9ecef',
                borderRadius: '8px',
                fontSize: '1rem',
                backgroundColor: 'white',
                cursor: 'pointer',
                outline: 'none'
              }}
            >
              <option value="todos">Todos los roles</option>
              <option value="medico">Médico</option>
              <option value="medico/a">Médico/a</option>
              <option value="medico_guardia">Médico de Guardia</option>
              <option value="medico_terapia">Médico UTI</option>
              <option value="enfermeria_uti">Enfermería UTI</option>
              <option value="internacion">Enfermería Internación</option>
            </select>
            
            <button
              onClick={() => setFiltros({busqueda: '', rol: 'todos', modo: 'todos'})}
              style={{
                padding: '12px 20px',
                background: '#95a5a6',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '1rem',
                cursor: 'pointer',
                transition: 'background 0.3s ease'
              }}
              onMouseOver={(e) => e.target.style.background = '#7f8c8d'}
              onMouseOut={(e) => e.target.style.background = '#95a5a6'}
            >
              🔄 Limpiar
            </button>
          </div>
        </div>

        {/* Estadísticas */}
        <div style={{
          background: 'white',
          padding: '25px',
          borderRadius: '15px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          marginBottom: '25px',
          display: 'flex',
          justifyContent: 'space-around',
          alignItems: 'center',
          width: '100%',
          maxWidth: '1000px'
        }}>
          <div style={{textAlign: 'center'}}>
            <div style={{fontSize: '2rem', fontWeight: '700', color: '#3498db', marginBottom: '5px'}}>
              {profesionalesFiltrados.length}
            </div>
            <div style={{color: '#7f8c8d', fontSize: '0.9rem'}}>Profesionales</div>
          </div>
          <div style={{textAlign: 'center'}}>
            <div style={{fontSize: '2rem', fontWeight: '700', color: '#e67e22', marginBottom: '5px'}}>
              {caps.length}
            </div>
            <div style={{color: '#7f8c8d', fontSize: '0.9rem'}}>CAPS Disponibles</div>
          </div>
          <div style={{textAlign: 'center'}}>
            <div style={{fontSize: '2rem', fontWeight: '700', color: '#27ae60', marginBottom: '5px'}}>
              {modosProfesionales.reduce((acc, p) => acc + (p.modos?.length || 0), 0)}
            </div>
            <div style={{color: '#7f8c8d', fontSize: '0.9rem'}}>Modos Asignados</div>
          </div>
        </div>

        {/* Lista de Profesionales */}
        <div style={{
          background: 'white',
          padding: '30px',
          borderRadius: '15px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          width: '100%',
          maxWidth: '1000px'
        }}>
          <h2 style={{
            color: '#2c3e50',
            margin: '0 0 25px 0',
            fontSize: '1.8rem',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            👥 Profesionales Médicos
            <span style={{
              background: '#3498db',
              color: 'white',
              padding: '5px 12px',
              borderRadius: '20px',
              fontSize: '0.9rem'
            }}>
              {profesionalesFiltrados.length}
            </span>
          </h2>
          
          {profesionalesFiltrados.length === 0 ? (
            <div style={{textAlign: 'center', padding: '40px'}}>
              <h3>👨‍⚕️ No se encontraron profesionales</h3>
              <p>No hay profesionales que coincidan con los filtros seleccionados</p>
            </div>
          ) : (
            <div style={{display: 'grid', gap: '20px'}}>
              {profesionalesFiltrados.map((profesional) => (
                <div key={profesional.id} style={{
                  background: '#f8f9fa',
                  border: '1px solid #e9ecef',
                  padding: '25px',
                  borderRadius: '12px',
                  transition: 'all 0.3s ease',
                  borderLeft: '4px solid #3498db'
                }}>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px'}}>
                    <div>
                      <h3 style={{margin: '0 0 8px 0', color: '#2c3e50', fontSize: '1.3rem', fontWeight: '600'}}>
                        {profesional.nombre_completo}
                      </h3>
                      <p style={{margin: '0 0 5px 0', color: '#7f8c8d', fontSize: '1rem'}}>
                        📧 {profesional.email}
                      </p>
                      <p style={{margin: '0', color: '#2c3e50', fontSize: '1rem'}}>
                        👨‍⚕️ {profesional.rol}
                      </p>
                    </div>
                    <div style={{
                      background: '#3498db',
                      color: 'white',
                      padding: '6px 12px',
                      borderRadius: '20px',
                      fontSize: '0.9rem',
                      fontWeight: '600'
                    }}>
                      {profesional.modos?.length || 0} modos
                    </div>
                  </div>
                  
                  {/* Botones de acción */}
                  <div style={{display: 'flex', gap: '12px', flexWrap: 'wrap'}}>
                    <button 
                      style={{
                        background: '#3498db',
                        color: 'white',
                        border: 'none',
                        padding: '10px 20px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '0.9rem',
                        fontWeight: '600',
                        transition: 'all 0.3s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                      onClick={() => asignarModo(profesional.id, 'hospital')}
                      onMouseOver={(e) => e.target.style.background = '#2980b9'}
                      onMouseOut={(e) => e.target.style.background = '#3498db'}
                    >
                      🏥 Asignar Hospital
                    </button>
                    
                    <select
                      style={{
                        background: '#e67e22',
                        color: 'white',
                        border: 'none',
                        padding: '10px 20px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '0.9rem',
                        fontWeight: '600',
                        transition: 'all 0.3s ease'
                      }}
                      onChange={(e) => {
                        if (e.target.value) {
                          asignarModo(profesional.id, 'caps', parseInt(e.target.value));
                          e.target.value = '';
                        }
                      }}
                      defaultValue=""
                    >
                      <option value="">🏘️ Asignar CAPS...</option>
                      {caps.map((cap) => (
                        <option key={cap.id} value={cap.id} style={{color: 'black'}}>
                          {cap.nombre}
                        </option>
                      ))}
                    </select>
                    
                    <button 
                      style={{
                        background: '#95a5a6',
                        color: 'white',
                        border: 'none',
                        padding: '10px 20px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '0.9rem',
                        fontWeight: '600',
                        transition: 'all 0.3s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                      onClick={() => abrirModalModos(profesional)}
                      onMouseOver={(e) => e.target.style.background = '#7f8c8d'}
                      onMouseOut={(e) => e.target.style.background = '#95a5a6'}
                    >
                      🔍 Ver Modos
                    </button>
                    
                    <button 
                      style={{
                        background: '#e74c3c',
                        color: 'white',
                        border: 'none',
                        padding: '10px 20px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '0.9rem',
                        fontWeight: '600',
                        transition: 'all 0.3s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                      onClick={() => {
                        const capsAsignados = profesional.modos?.filter(m => m.modo === 'caps') || [];
                        if (capsAsignados.length === 0) {
                          alert('No hay CAPS asignados para eliminar');
                          return;
                        }
                        
                        const capsList = capsAsignados.map((caps, index) => 
                          `${index + 1}. ${caps.caps_nombre} (ID: ${caps.caps_id})`
                        ).join('\n');
                        
                        const capsToRemove = prompt(
                          `CAPS asignados:\n${capsList}\n\nIngresa el ID del CAPS que quieres eliminar:`
                        );
                        
                        if (capsToRemove && !isNaN(capsToRemove)) {
                          const capsId = parseInt(capsToRemove);
                          const capsToDelete = capsAsignados.find(c => c.caps_id === capsId);
                          
                          if (capsToDelete) {
                            if (confirm(`¿Eliminar el CAPS "${capsToDelete.caps_nombre}"?`)) {
                              desasignarModo(profesional.id, 'caps', capsId);
                            }
                          } else {
                            alert('ID de CAPS no válido');
                          }
                        }
                      }}
                      onMouseOver={(e) => e.target.style.background = '#c0392b'}
                      onMouseOut={(e) => e.target.style.background = '#e74c3c'}
                    >
                      ❌ Quitar CAPS
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      {/* Modal para ver modos */}
      {modalAbierto && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '15px',
            padding: '30px',
            maxWidth: '600px',
            width: '90%',
            maxHeight: '80vh',
            overflow: 'auto',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
            position: 'relative'
          }}>
            {/* Botón cerrar */}
            <button
              onClick={cerrarModal}
              style={{
                position: 'absolute',
                top: '15px',
                right: '15px',
                background: '#e74c3c',
                color: 'white',
                border: 'none',
                borderRadius: '50%',
                width: '30px',
                height: '30px',
                cursor: 'pointer',
                fontSize: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              ×
            </button>
            
            {/* Header del modal */}
            <div style={{
              textAlign: 'center',
              marginBottom: '25px',
              borderBottom: '2px solid #f8f9fa',
              paddingBottom: '15px'
            }}>
              <h2 style={{
                color: '#2c3e50',
                margin: '0 0 10px 0',
                fontSize: '1.8rem',
                fontWeight: '700'
              }}>
                🎭 Modos de Trabajo
              </h2>
              <h3 style={{
                color: '#7f8c8d',
                margin: '0',
                fontSize: '1.2rem',
                fontWeight: '500'
              }}>
                {profesionalSeleccionado?.nombre_completo}
              </h3>
              <p style={{
                color: '#95a5a6',
                margin: '5px 0 0 0',
                fontSize: '1rem'
              }}>
                {profesionalSeleccionado?.email} • {profesionalSeleccionado?.rol}
              </p>
            </div>
            
            {/* Lista de modos */}
            <div style={{marginBottom: '25px'}}>
              <h4 style={{
                color: '#2c3e50',
                margin: '0 0 15px 0',
                fontSize: '1.2rem',
                fontWeight: '600'
              }}>
                📋 Modos Asignados ({profesionalSeleccionado?.modos?.length || 0})
              </h4>
              
              {profesionalSeleccionado?.modos?.length === 0 ? (
                <div style={{
                  textAlign: 'center',
                  padding: '30px',
                  background: '#f8f9fa',
                  borderRadius: '10px',
                  color: '#7f8c8d'
                }}>
                  <div style={{fontSize: '3rem', marginBottom: '10px'}}>🏥</div>
                  <p style={{margin: '0', fontSize: '1.1rem'}}>No hay modos asignados</p>
                </div>
              ) : (
                <div style={{display: 'flex', flexDirection: 'column', gap: '15px'}}>
                  {profesionalSeleccionado?.modos?.map((modo, index) => (
                    <div key={modo.id} style={{
                      background: modo.modo === 'hospital' ? '#e3f2fd' : '#fff3e0',
                      border: `2px solid ${modo.modo === 'hospital' ? '#2196f3' : '#ff9800'}`,
                      borderRadius: '10px',
                      padding: '20px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '15px'
                    }}>
                      <div style={{
                        fontSize: '2rem',
                        background: modo.modo === 'hospital' ? '#2196f3' : '#ff9800',
                        color: 'white',
                        borderRadius: '50%',
                        width: '50px',
                        height: '50px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        {modo.modo === 'hospital' ? '🏥' : '🏘️'}
                      </div>
                      
                      <div style={{flex: 1}}>
                        <h5 style={{
                          margin: '0 0 5px 0',
                          color: '#2c3e50',
                          fontSize: '1.1rem',
                          fontWeight: '600'
                        }}>
                          {modo.modo === 'hospital' ? 'Hospital Eva Perón' : modo.caps_nombre}
                        </h5>
                        <p style={{
                          margin: '0 0 5px 0',
                          color: '#7f8c8d',
                          fontSize: '0.95rem'
                        }}>
                          {modo.modo === 'hospital' ? 'Consultas, guardia, UTI...' : modo.caps_direccion}
                        </p>
                        <div style={{
                          display: 'flex',
                          gap: '10px',
                          alignItems: 'center'
                        }}>
                          <span style={{
                            background: modo.activo ? '#27ae60' : '#e74c3c',
                            color: 'white',
                            padding: '4px 8px',
                            borderRadius: '12px',
                            fontSize: '0.8rem',
                            fontWeight: '600'
                          }}>
                            {modo.activo ? '✅ Activo' : '❌ Inactivo'}
                          </span>
                          <span style={{
                            background: '#95a5a6',
                            color: 'white',
                            padding: '4px 8px',
                            borderRadius: '12px',
                            fontSize: '0.8rem',
                            fontWeight: '600'
                          }}>
                            ID: {modo.id}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {/* Botones de acción */}
            <div style={{
              display: 'flex',
              gap: '15px',
              justifyContent: 'center',
              paddingTop: '20px',
              borderTop: '2px solid #f8f9fa'
            }}>
              <button
                onClick={cerrarModal}
                style={{
                  padding: '12px 25px',
                  background: '#3498db',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'background 0.3s ease'
                }}
                onMouseOver={(e) => e.target.style.background = '#2980b9'}
                onMouseOut={(e) => e.target.style.background = '#3498db'}
              >
                ✅ Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionModosProfesionales;
