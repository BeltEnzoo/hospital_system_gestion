import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SidebarSistemas from '../components/SidebarSistemas';
import styles from './ListaCaps.module.css';

const ListaCaps = () => {
  console.log('🔍 ListaCaps - Componente iniciado');
  const [caps, setCaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalEliminar, setModalEliminar] = useState(false);
  const [capsAEliminar, setCapsAEliminar] = useState(null);
  const [modalEspecialidades, setModalEspecialidades] = useState(false);
  const [capsEspecialidades, setCapsEspecialidades] = useState(null);
  const [especialidades, setEspecialidades] = useState([]);
  const [especialidadesCaps, setEspecialidadesCaps] = useState([]);
  const [especialidadesUnicas, setEspecialidadesUnicas] = useState(0);
  const [modalCrear, setModalCrear] = useState(false);
  const [formularioCrear, setFormularioCrear] = useState({
    nombre: '',
    direccion: '',
    tipo: 'basico',
    telefono: '',
    email: '',
    descripcion: ''
  });
  const [modalEditar, setModalEditar] = useState(false);
  const [capsAEditar, setCapsAEditar] = useState(null);
  const [formularioEditar, setFormularioEditar] = useState({
    nombre: '',
    direccion: '',
    tipo: 'basico',
    telefono: '',
    email: '',
    descripcion: '',
    estado: 'activo'
  });

  useEffect(() => {
    cargarCaps();
  }, []);

  const cargarCaps = async () => {
    try {
      console.log('🔍 ListaCaps - Iniciando carga de CAPS');
      setLoading(true);
      const token = localStorage.getItem('token');
      console.log('🔍 ListaCaps - Token:', token ? 'Presente' : 'Ausente');
      
      const response = await fetch('/api/caps', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      console.log('🔍 ListaCaps - Response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('🔍 ListaCaps - Datos recibidos:', data);
        setCaps(data.data || []);
        
        // Cargar especialidades únicas
        const especialidadesUnicas = await obtenerEspecialidadesUnicas();
        setEspecialidadesUnicas(especialidadesUnicas);
      } else {
        console.error('❌ Error al cargar CAPS - Status:', response.status);
        const errorText = await response.text();
        console.error('❌ Error response:', errorText);
      }
    } catch (error) {
      console.error('❌ Error al cargar CAPS:', error);
    } finally {
      setLoading(false);
    }
  };

  const cargarEspecialidades = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/especialidades', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setEspecialidades(data || []);
      }
    } catch (error) {
      console.error('Error al cargar especialidades:', error);
    }
  };

  const cargarEspecialidadesCaps = async (capsId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/caps/${capsId}/especialidades`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setEspecialidadesCaps(data.data || []);
      }
    } catch (error) {
      console.error('Error al cargar especialidades del CAPS:', error);
    }
  };

  const eliminarCaps = async (capsId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/caps/${capsId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        alert('CAPS eliminado exitosamente');
        cargarCaps(); // Recargar la lista
        setModalEliminar(false);
        setCapsAEliminar(null);
      } else {
        const error = await response.json();
        alert(error.message || 'Error al eliminar CAPS');
      }
    } catch (error) {
      console.error('Error al eliminar CAPS:', error);
      alert('Error al eliminar CAPS');
    }
  };

  const agregarEspecialidadCaps = async (capsId, especialidadId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/caps/${capsId}/especialidades`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ especialidad_id: especialidadId })
      });
      
      if (response.ok) {
        alert('Especialidad agregada exitosamente');
        cargarEspecialidadesCaps(capsId);
        cargarCaps(); // Actualizar estadísticas
      } else {
        const error = await response.json();
        alert(error.message || 'Error al agregar especialidad');
      }
    } catch (error) {
      console.error('Error al agregar especialidad:', error);
      alert('Error al agregar especialidad');
    }
  };

  const eliminarEspecialidadCaps = async (capsId, especialidadId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/caps/${capsId}/especialidades/${especialidadId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        alert('Especialidad eliminada exitosamente');
        cargarEspecialidadesCaps(capsId);
        cargarCaps(); // Actualizar estadísticas
      } else {
        const error = await response.json();
        alert(error.message || 'Error al eliminar especialidad');
      }
    } catch (error) {
      console.error('Error al eliminar especialidad:', error);
      alert('Error al eliminar especialidad');
    }
  };

  const abrirModalEliminar = (cap) => {
    setCapsAEliminar(cap);
    setModalEliminar(true);
  };

  const abrirModalEspecialidades = async (cap) => {
    setCapsEspecialidades(cap);
    setModalEspecialidades(true);
    await cargarEspecialidades();
    await cargarEspecialidadesCaps(cap.id);
  };

  const crearCaps = async () => {
    try {
      // Validaciones
      if (!formularioCrear.nombre.trim()) {
        alert('El nombre del CAPS es obligatorio');
        return;
      }
      if (!formularioCrear.direccion.trim()) {
        alert('La dirección del CAPS es obligatoria');
        return;
      }

      const token = localStorage.getItem('token');
      const response = await fetch('/api/caps', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formularioCrear)
      });
      
      if (response.ok) {
        alert('CAPS creado exitosamente');
        cargarCaps(); // Recargar la lista
        setModalCrear(false);
        setFormularioCrear({
          nombre: '',
          direccion: '',
          tipo: 'basico',
          telefono: '',
          email: '',
          descripcion: ''
        });
      } else {
        const error = await response.json();
        alert(error.message || 'Error al crear CAPS');
      }
    } catch (error) {
      console.error('Error al crear CAPS:', error);
      alert('Error al crear CAPS');
    }
  };

  const abrirModalCrear = () => {
    setModalCrear(true);
  };

  const editarCaps = async () => {
    try {
      // Validaciones
      if (!formularioEditar.nombre.trim()) {
        alert('El nombre del CAPS es obligatorio');
        return;
      }
      if (!formularioEditar.direccion.trim()) {
        alert('La dirección del CAPS es obligatoria');
        return;
      }

      const token = localStorage.getItem('token');
      const response = await fetch(`/api/caps/${capsAEditar.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formularioEditar)
      });
      
      if (response.ok) {
        alert('CAPS actualizado exitosamente');
        cargarCaps(); // Recargar la lista
        setModalEditar(false);
        setCapsAEditar(null);
        setFormularioEditar({
          nombre: '',
          direccion: '',
          tipo: 'basico',
          telefono: '',
          email: '',
          descripcion: '',
          estado: 'activo'
        });
      } else {
        const error = await response.json();
        alert(error.message || 'Error al actualizar CAPS');
      }
    } catch (error) {
      console.error('Error al actualizar CAPS:', error);
      alert('Error al actualizar CAPS');
    }
  };

  const abrirModalEditar = (cap) => {
    setCapsAEditar(cap);
    setFormularioEditar({
      nombre: cap.nombre || '',
      direccion: cap.direccion || '',
      tipo: cap.tipo || 'basico',
      telefono: cap.telefono || '',
      email: cap.email || '',
      descripcion: cap.descripcion || '',
      estado: cap.estado || 'activo'
    });
    setModalEditar(true);
  };

  // Función para obtener especialidades únicas
  const obtenerEspecialidadesUnicas = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/especialidades', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        return data.length; // Retorna el número de especialidades únicas
      }
      return 0;
    } catch (error) {
      console.error('Error al obtener especialidades únicas:', error);
      return 0;
    }
  };


  console.log('🔍 ListaCaps - Renderizando, loading:', loading, 'caps:', caps.length);

  if (loading) {
    console.log('🔍 ListaCaps - Mostrando loading...');
    return (
      <SidebarSistemas>
        <div style={{padding: '20px', backgroundColor: 'yellow', color: 'black'}}>
          <h1>Cargando CAPS...</h1>
        </div>
      </SidebarSistemas>
    );
  }

  console.log('🔍 ListaCaps - Renderizando contenido principal');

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
            🏘️ Gestión de CAPS
          </h1>
          <p style={{
            fontSize: '1.1rem',
            margin: '0 0 20px 0',
            color: '#7f8c8d',
            maxWidth: '600px',
            margin: '0 auto 20px auto'
          }}>
            Administra los Centros de Atención Primaria de Salud
          </p>
          
          {/* Botón Crear Nuevo CAPS */}
          <button 
            style={{
              background: '#27ae60',
              color: 'white',
              border: 'none',
              padding: '15px 30px',
              borderRadius: '10px',
              fontSize: '1.1rem',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              margin: '0 auto',
              boxShadow: '0 4px 15px rgba(39, 174, 96, 0.3)'
            }}
            onMouseOver={(e) => {
              e.target.style.background = '#229954';
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 6px 20px rgba(39, 174, 96, 0.4)';
            }}
            onMouseOut={(e) => {
              e.target.style.background = '#27ae60';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 15px rgba(39, 174, 96, 0.3)';
            }}
            onClick={abrirModalCrear}
          >
            ➕ Crear Nuevo CAPS
          </button>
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
              {caps.length}
          </div>
            <div style={{color: '#7f8c8d', fontSize: '0.9rem'}}>Total CAPS</div>
          </div>
          <div style={{textAlign: 'center'}}>
            <div style={{fontSize: '2rem', fontWeight: '700', color: '#e67e22', marginBottom: '5px'}}>
              {caps.filter(cap => cap.estado === 'activo').length}
          </div>
            <div style={{color: '#7f8c8d', fontSize: '0.9rem'}}>CAPS Activos</div>
        </div>
          <div style={{textAlign: 'center'}}>
            <div style={{fontSize: '2rem', fontWeight: '700', color: '#27ae60', marginBottom: '5px'}}>
              {especialidadesUnicas}
          </div>
            <div style={{color: '#7f8c8d', fontSize: '0.9rem'}}>Especialidades Únicas</div>
          </div>
        </div>

        {/* Lista de CAPS */}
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
            🏘️ Lista de CAPS
            <span style={{
              background: '#3498db',
              color: 'white',
              padding: '5px 12px',
              borderRadius: '20px',
              fontSize: '0.9rem'
            }}>
              {caps.length}
            </span>
          </h2>
          
          {caps.length === 0 ? (
            <div style={{textAlign: 'center', padding: '40px'}}>
              <h3>🏘️ No hay CAPS registrados</h3>
              <p>No se encontraron CAPS en el sistema</p>
            </div>
          ) : (
            <div style={{display: 'grid', gap: '20px'}}>
              {caps.map((cap, index) => (
                <div key={cap.id} style={{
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
                        {cap.nombre}
                      </h3>
                      <p style={{margin: '0 0 5px 0', color: '#7f8c8d', fontSize: '1rem'}}>
                        📍 {cap.direccion}
                      </p>
                      <p style={{margin: '0', color: '#2c3e50', fontSize: '1rem'}}>
                        🏥 {cap.tipo === 'basico' ? 'Básico' : 'Especial'}
                      </p>
                    </div>
                    <div style={{
                      background: cap.estado === 'activo' ? '#27ae60' : '#e74c3c',
                      color: 'white',
                      padding: '6px 12px',
                      borderRadius: '20px',
                      fontSize: '0.9rem',
                      fontWeight: '600'
                    }}>
                      {cap.estado === 'activo' ? '✅ Activo' : '❌ Inactivo'}
                    </div>
                  </div>

                  {/* Información adicional */}
                  <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '20px'}}>
                    <div style={{textAlign: 'center', padding: '15px', background: 'white', borderRadius: '8px', border: '1px solid #e9ecef'}}>
                      <div style={{fontSize: '1.5rem', fontWeight: '700', color: '#3498db', marginBottom: '5px'}}>
                        {parseInt(cap.total_especialidades) || 0}
                      </div>
                      <div style={{color: '#7f8c8d', fontSize: '0.9rem'}}>Especialidades</div>
                    </div>
                    <div style={{textAlign: 'center', padding: '15px', background: 'white', borderRadius: '8px', border: '1px solid #e9ecef'}}>
                      <div style={{fontSize: '1.5rem', fontWeight: '700', color: '#e67e22', marginBottom: '5px'}}>
                        {parseInt(cap.total_profesionales) || 0}
                    </div>
                      <div style={{color: '#7f8c8d', fontSize: '0.9rem'}}>Profesionales</div>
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
                      onMouseOver={(e) => e.target.style.background = '#2980b9'}
                      onMouseOut={(e) => e.target.style.background = '#3498db'}
                      onClick={() => abrirModalEditar(cap)}
                    >
                      ✏️ Editar
                    </button>
                    
                    <button
                      style={{
                        background: '#9b59b6',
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
                      onMouseOver={(e) => e.target.style.background = '#8e44ad'}
                      onMouseOut={(e) => e.target.style.background = '#9b59b6'}
                      onClick={() => abrirModalEspecialidades(cap)}
                    >
                      🏥 Gestionar Especialidades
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
                      onMouseOver={(e) => e.target.style.background = '#c0392b'}
                      onMouseOut={(e) => e.target.style.background = '#e74c3c'}
                      onClick={() => abrirModalEliminar(cap)}
                    >
                      🗑️ Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      {/* Modal de Eliminar CAPS */}
      {modalEliminar && (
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
            maxWidth: '500px',
            width: '90%',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
            textAlign: 'center'
          }}>
            <h2 style={{
              color: '#e74c3c',
              margin: '0 0 20px 0',
              fontSize: '1.8rem',
              fontWeight: '700'
            }}>
              ⚠️ Confirmar Eliminación
            </h2>
            <p style={{
              color: '#2c3e50',
              margin: '0 0 25px 0',
              fontSize: '1.1rem',
              lineHeight: '1.5'
            }}>
              ¿Estás seguro de que quieres eliminar el CAPS <strong>"{capsAEliminar?.nombre}"</strong>?
            </p>
            <p style={{
              color: '#e74c3c',
              margin: '0 0 25px 0',
              fontSize: '0.9rem',
              fontWeight: '600'
            }}>
              Esta acción no se puede deshacer.
            </p>
            <div style={{
              display: 'flex',
              gap: '15px',
              justifyContent: 'center'
            }}>
              <button
                onClick={() => {
                  setModalEliminar(false);
                  setCapsAEliminar(null);
                }}
                style={{
                  padding: '12px 25px',
                  background: '#95a5a6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'background 0.3s ease'
                }}
                onMouseOver={(e) => e.target.style.background = '#7f8c8d'}
                onMouseOut={(e) => e.target.style.background = '#95a5a6'}
              >
                ❌ Cancelar
              </button>
              <button
                onClick={() => eliminarCaps(capsAEliminar.id)}
                style={{
                  padding: '12px 25px',
                  background: '#e74c3c',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'background 0.3s ease'
                }}
                onMouseOver={(e) => e.target.style.background = '#c0392b'}
                onMouseOut={(e) => e.target.style.background = '#e74c3c'}
              >
                🗑️ Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Gestionar Especialidades */}
      {modalEspecialidades && (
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
            maxWidth: '800px',
            width: '90%',
            maxHeight: '80vh',
            overflow: 'auto',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)'
          }}>
            <h2 style={{
              color: '#2c3e50',
              margin: '0 0 20px 0',
              fontSize: '1.8rem',
              fontWeight: '700',
              textAlign: 'center'
            }}>
              🏥 Gestionar Especialidades - {capsEspecialidades?.nombre}
            </h2>
            
            {/* Especialidades actuales */}
            <div style={{marginBottom: '30px'}}>
              <h3 style={{
                color: '#2c3e50',
                margin: '0 0 15px 0',
                fontSize: '1.2rem',
                fontWeight: '600'
              }}>
                Especialidades Asignadas ({especialidadesCaps.length})
              </h3>
              {especialidadesCaps.length === 0 ? (
                <div style={{
                  textAlign: 'center',
                  padding: '20px',
                  background: '#f8f9fa',
                  borderRadius: '8px',
                  color: '#7f8c8d'
                }}>
                  No hay especialidades asignadas
                </div>
              ) : (
                <div style={{display: 'grid', gap: '10px'}}>
                  {especialidadesCaps.map((esp) => (
                    <div key={esp.id} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '15px',
                      background: '#f8f9fa',
                      borderRadius: '8px',
                      border: '1px solid #e9ecef'
                    }}>
                      <span style={{fontWeight: '600', color: '#2c3e50'}}>
                        {esp.nombre}
                      </span>
                      <button
                        onClick={() => eliminarEspecialidadCaps(capsEspecialidades.id, esp.id)}
                        style={{
                          background: '#e74c3c',
                          color: 'white',
                          border: 'none',
                          padding: '8px 15px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '0.9rem',
                          fontWeight: '600'
                        }}
                        onMouseOver={(e) => e.target.style.background = '#c0392b'}
                        onMouseOut={(e) => e.target.style.background = '#e74c3c'}
                      >
                        ❌ Eliminar
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Agregar nueva especialidad */}
            <div style={{marginBottom: '30px'}}>
              <h3 style={{
                color: '#2c3e50',
                margin: '0 0 15px 0',
                fontSize: '1.2rem',
                fontWeight: '600'
              }}>
                Agregar Especialidad
              </h3>
              <select
                onChange={(e) => {
                  if (e.target.value) {
                    agregarEspecialidadCaps(capsEspecialidades.id, parseInt(e.target.value));
                    e.target.value = '';
                  }
                }}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '2px solid #e9ecef',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  backgroundColor: 'white',
                  cursor: 'pointer',
                  outline: 'none'
                }}
                defaultValue=""
              >
                <option value="">Seleccionar especialidad...</option>
                {especialidades
                  .filter(esp => !especialidadesCaps.some(espCaps => espCaps.id === esp.id))
                  .map((esp) => (
                    <option key={esp.id} value={esp.id}>
                      {esp.nombre}
                    </option>
                  ))}
              </select>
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
                onClick={() => {
                  setModalEspecialidades(false);
                  setCapsEspecialidades(null);
                  setEspecialidadesCaps([]);
                }}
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

      {/* Modal de Crear CAPS */}
      {modalCrear && (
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
            maxHeight: '90vh',
            overflow: 'auto',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)'
          }}>
            <h2 style={{
              color: '#2c3e50',
              margin: '0 0 25px 0',
              fontSize: '1.8rem',
              fontWeight: '700',
              textAlign: 'center'
            }}>
              ➕ Crear Nuevo CAPS
            </h2>
            
            <div style={{display: 'grid', gap: '20px'}}>
              {/* Nombre */}
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontWeight: '600',
                  color: '#2c3e50'
                }}>
                  Nombre del CAPS *
                </label>
                <input
                  type="text"
                  value={formularioCrear.nombre}
                  onChange={(e) => setFormularioCrear({...formularioCrear, nombre: e.target.value})}
                  placeholder="Ej: CAPS Centro"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '2px solid #e9ecef',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    outline: 'none',
                    transition: 'border-color 0.3s ease'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#3498db'}
                  onBlur={(e) => e.target.style.borderColor = '#e9ecef'}
                />
              </div>

              {/* Dirección */}
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontWeight: '600',
                  color: '#2c3e50'
                }}>
                  Dirección *
                </label>
                <input
                  type="text"
                  value={formularioCrear.direccion}
                  onChange={(e) => setFormularioCrear({...formularioCrear, direccion: e.target.value})}
                  placeholder="Ej: Av. Principal 123, Barrio Centro"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '2px solid #e9ecef',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    outline: 'none',
                    transition: 'border-color 0.3s ease'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#3498db'}
                  onBlur={(e) => e.target.style.borderColor = '#e9ecef'}
                />
              </div>

              {/* Tipo y Teléfono en la misma fila */}
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px'}}>
                <div>
                  <label style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontWeight: '600',
                    color: '#2c3e50'
                  }}>
                    Tipo
                  </label>
                  <select
                    value={formularioCrear.tipo}
                    onChange={(e) => setFormularioCrear({...formularioCrear, tipo: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '2px solid #e9ecef',
                      borderRadius: '8px',
                      fontSize: '1rem',
                      backgroundColor: 'white',
                      cursor: 'pointer',
                      outline: 'none'
                    }}
                  >
                    <option value="basico">Básico</option>
                    <option value="especial">Especial</option>
                  </select>
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontWeight: '600',
                    color: '#2c3e50'
                  }}>
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    value={formularioCrear.telefono}
                    onChange={(e) => setFormularioCrear({...formularioCrear, telefono: e.target.value})}
                    placeholder="Ej: 011-1234-5678"
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '2px solid #e9ecef',
                      borderRadius: '8px',
                      fontSize: '1rem',
                      outline: 'none',
                      transition: 'border-color 0.3s ease'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#3498db'}
                    onBlur={(e) => e.target.style.borderColor = '#e9ecef'}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontWeight: '600',
                  color: '#2c3e50'
                }}>
                  Email
                </label>
                <input
                  type="email"
                  value={formularioCrear.email}
                  onChange={(e) => setFormularioCrear({...formularioCrear, email: e.target.value})}
                  placeholder="Ej: caps@hospital.com"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '2px solid #e9ecef',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    outline: 'none',
                    transition: 'border-color 0.3s ease'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#3498db'}
                  onBlur={(e) => e.target.style.borderColor = '#e9ecef'}
                />
              </div>

              {/* Descripción */}
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontWeight: '600',
                  color: '#2c3e50'
                }}>
                  Descripción
                </label>
                <textarea
                  value={formularioCrear.descripcion}
                  onChange={(e) => setFormularioCrear({...formularioCrear, descripcion: e.target.value})}
                  placeholder="Descripción del CAPS (opcional)"
                  rows="3"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '2px solid #e9ecef',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    outline: 'none',
                    transition: 'border-color 0.3s ease',
                    resize: 'vertical',
                    fontFamily: 'inherit'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#3498db'}
                  onBlur={(e) => e.target.style.borderColor = '#e9ecef'}
                />
              </div>
            </div>

            {/* Botones de acción */}
            <div style={{
              display: 'flex',
              gap: '15px',
              justifyContent: 'center',
              marginTop: '30px',
              paddingTop: '20px',
              borderTop: '2px solid #f8f9fa'
            }}>
              <button
                onClick={() => {
                  setModalCrear(false);
                  setFormularioCrear({
                    nombre: '',
                    direccion: '',
                    tipo: 'basico',
                    telefono: '',
                    email: '',
                    descripcion: ''
                  });
                }}
                style={{
                  padding: '12px 25px',
                  background: '#95a5a6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'background 0.3s ease'
                }}
                onMouseOver={(e) => e.target.style.background = '#7f8c8d'}
                onMouseOut={(e) => e.target.style.background = '#95a5a6'}
              >
                ❌ Cancelar
              </button>
              <button
                onClick={crearCaps}
                style={{
                  padding: '12px 25px',
                  background: '#27ae60',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'background 0.3s ease'
                }}
                onMouseOver={(e) => e.target.style.background = '#229954'}
                onMouseOut={(e) => e.target.style.background = '#27ae60'}
              >
                ✅ Crear CAPS
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Editar CAPS */}
      {modalEditar && (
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
            maxHeight: '90vh',
            overflow: 'auto',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)'
          }}>
            <h2 style={{
              color: '#2c3e50',
              margin: '0 0 25px 0',
              fontSize: '1.8rem',
              fontWeight: '700',
              textAlign: 'center'
            }}>
              ✏️ Editar CAPS - {capsAEditar?.nombre}
            </h2>
            
            <div style={{display: 'grid', gap: '20px'}}>
              {/* Nombre */}
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontWeight: '600',
                  color: '#2c3e50'
                }}>
                  Nombre del CAPS *
                </label>
                <input
                  type="text"
                  value={formularioEditar.nombre}
                  onChange={(e) => setFormularioEditar({...formularioEditar, nombre: e.target.value})}
                  placeholder="Ej: CAPS Centro"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '2px solid #e9ecef',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    outline: 'none',
                    transition: 'border-color 0.3s ease'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#3498db'}
                  onBlur={(e) => e.target.style.borderColor = '#e9ecef'}
                />
              </div>

              {/* Dirección */}
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontWeight: '600',
                  color: '#2c3e50'
                }}>
                  Dirección *
                </label>
                <input
                  type="text"
                  value={formularioEditar.direccion}
                  onChange={(e) => setFormularioEditar({...formularioEditar, direccion: e.target.value})}
                  placeholder="Ej: Av. Principal 123, Barrio Centro"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '2px solid #e9ecef',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    outline: 'none',
                    transition: 'border-color 0.3s ease'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#3498db'}
                  onBlur={(e) => e.target.style.borderColor = '#e9ecef'}
                />
              </div>

              {/* Tipo y Teléfono en la misma fila */}
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px'}}>
                <div>
                  <label style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontWeight: '600',
                    color: '#2c3e50'
                  }}>
                    Tipo
                  </label>
                  <select
                    value={formularioEditar.tipo}
                    onChange={(e) => setFormularioEditar({...formularioEditar, tipo: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '2px solid #e9ecef',
                      borderRadius: '8px',
                      fontSize: '1rem',
                      backgroundColor: 'white',
                      cursor: 'pointer',
                      outline: 'none'
                    }}
                  >
                    <option value="basico">Básico</option>
                    <option value="especial">Especial</option>
                  </select>
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontWeight: '600',
                    color: '#2c3e50'
                  }}>
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    value={formularioEditar.telefono}
                    onChange={(e) => setFormularioEditar({...formularioEditar, telefono: e.target.value})}
                    placeholder="Ej: 011-1234-5678"
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '2px solid #e9ecef',
                      borderRadius: '8px',
                      fontSize: '1rem',
                      outline: 'none',
                      transition: 'border-color 0.3s ease'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#3498db'}
                    onBlur={(e) => e.target.style.borderColor = '#e9ecef'}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontWeight: '600',
                  color: '#2c3e50'
                }}>
                  Email
                </label>
                <input
                  type="email"
                  value={formularioEditar.email}
                  onChange={(e) => setFormularioEditar({...formularioEditar, email: e.target.value})}
                  placeholder="Ej: caps@hospital.com"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '2px solid #e9ecef',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    outline: 'none',
                    transition: 'border-color 0.3s ease'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#3498db'}
                  onBlur={(e) => e.target.style.borderColor = '#e9ecef'}
                />
              </div>

              {/* Descripción */}
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontWeight: '600',
                  color: '#2c3e50'
                }}>
                  Descripción
                </label>
                <textarea
                  value={formularioEditar.descripcion}
                  onChange={(e) => setFormularioEditar({...formularioEditar, descripcion: e.target.value})}
                  placeholder="Descripción del CAPS (opcional)"
                  rows="3"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '2px solid #e9ecef',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    outline: 'none',
                    transition: 'border-color 0.3s ease',
                    resize: 'vertical',
                    fontFamily: 'inherit'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#3498db'}
                  onBlur={(e) => e.target.style.borderColor = '#e9ecef'}
                />
              </div>
            </div>

            {/* Botones de acción */}
            <div style={{
              display: 'flex',
              gap: '15px',
              justifyContent: 'center',
              marginTop: '30px',
              paddingTop: '20px',
              borderTop: '2px solid #f8f9fa'
            }}>
              <button
                onClick={() => {
                  setModalEditar(false);
                  setCapsAEditar(null);
                  setFormularioEditar({
                    nombre: '',
                    direccion: '',
                    tipo: 'basico',
                    telefono: '',
                    email: '',
                    descripcion: '',
                    estado: 'activo'
                  });
                }}
                style={{
                  padding: '12px 25px',
                  background: '#95a5a6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'background 0.3s ease'
                }}
                onMouseOver={(e) => e.target.style.background = '#7f8c8d'}
                onMouseOut={(e) => e.target.style.background = '#95a5a6'}
              >
                ❌ Cancelar
              </button>
              <button
                onClick={editarCaps}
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
                ✅ Actualizar CAPS
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ListaCaps;
