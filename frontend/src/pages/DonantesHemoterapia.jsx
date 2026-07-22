import React, { useEffect, useState, useRef } from 'react';
import SidebarHemoterapia from '../components/SidebarHemoterapia';
import styles from './DonantesHemoterapia.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const grupos = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const DonantesHemoterapia = () => {
  const [donantes, setDonantes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [usuarioId, setUsuarioId] = useState(null);
  const [usuarioDetectado, setUsuarioDetectado] = useState(false);
  const [form, setForm] = useState({
    nombre_completo: '',
    dni: '',
    grupo_sanguineo: '',
    telefono: '',
    email: '',
    fecha_nacimiento: '',
    fecha_ultima_donacion: ''
  });
  const [usuariosCoincidentes, setUsuariosCoincidentes] = useState([]);
  const [mostrarListaUsuarios, setMostrarListaUsuarios] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [resultadosBusqueda, setResultadosBusqueda] = useState([]);
  const [buscando, setBuscando] = useState(false);
  const [showResultados, setShowResultados] = useState(false);
  const debounceRef = useRef();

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

  // Buscar usuario por DNI
  const buscarUsuarioPorDNI = async (dni) => {
    if (!dni) return;
    setUsuarioDetectado(false);
    setUsuarioId(null);
    setUsuariosCoincidentes([]);
    setMostrarListaUsuarios(false);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/usuarios/buscar?query=${encodeURIComponent(dni)}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const usuario = await res.json();
        setForm(f => ({
          ...f,
          nombre_completo: usuario.nombre_completo || f.nombre_completo,
          dni: usuario.dni || f.dni,
          telefono: usuario.telefono || f.telefono,
          email: usuario.email || f.email,
          fecha_nacimiento: usuario.fecha_nacimiento || f.fecha_nacimiento
        }));
        setUsuarioId(usuario.id);
        setUsuarioDetectado(true);
      }
    } catch (err) {
      // No autocompletar si no existe
    }
  };

  // Buscar usuarios por nombre completo (búsqueda parcial)
  const buscarUsuariosPorNombre = async (nombre) => {
    if (!nombre || nombre.length < 4) {
      setUsuariosCoincidentes([]);
      setMostrarListaUsuarios(false);
      return;
    }
    setUsuarioDetectado(false);
    setUsuarioId(null);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/usuarios?search=${encodeURIComponent(nombre)}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const usuarios = await res.json();
        if (usuarios.length === 1) {
          // Autocompletar si hay solo uno
          const usuario = usuarios[0];
          setForm(f => ({
            ...f,
            nombre_completo: usuario.nombre_completo || f.nombre_completo,
            dni: usuario.dni || f.dni,
            telefono: usuario.telefono || f.telefono,
            email: usuario.email || f.email,
            fecha_nacimiento: usuario.fecha_nacimiento || f.fecha_nacimiento
          }));
          setUsuarioId(usuario.id);
          setUsuarioDetectado(true);
          setUsuariosCoincidentes([]);
          setMostrarListaUsuarios(false);
        } else if (usuarios.length > 1) {
          setUsuariosCoincidentes(usuarios);
          setMostrarListaUsuarios(true);
        } else {
          setUsuariosCoincidentes([]);
          setMostrarListaUsuarios(false);
        }
      }
    } catch (err) {
      setUsuariosCoincidentes([]);
      setMostrarListaUsuarios(false);
    }
  };

  const handleSeleccionUsuario = (usuario) => {
    setForm(f => ({
      ...f,
      nombre_completo: usuario.nombre_completo || f.nombre_completo,
      dni: usuario.dni || f.dni,
      telefono: usuario.telefono || f.telefono,
      email: usuario.email || f.email,
      fecha_nacimiento: usuario.fecha_nacimiento || f.fecha_nacimiento
    }));
    setUsuarioId(usuario.id);
    setUsuarioDetectado(true);
    setUsuariosCoincidentes([]);
    setMostrarListaUsuarios(false);
  };

  // Buscar usuarios por nombre o DNI automáticamente (debounce)
  useEffect(() => {
    if (busqueda.length < 2) {
      setResultadosBusqueda([]);
      setShowResultados(false);
      return;
    }
    setBuscando(true);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API}/usuarios?search=${encodeURIComponent(busqueda)}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        setResultadosBusqueda(data);
        setShowResultados(true);
      } catch (err) {
        setResultadosBusqueda([]);
        setShowResultados(true);
      } finally {
        setBuscando(false);
      }
    }, 400); // 400ms debounce
    return () => clearTimeout(debounceRef.current);
  }, [busqueda]);

  // Seleccionar usuario de la búsqueda
  const handleSelectUsuario = (usuario) => {
    setForm(f => ({
      ...f,
      nombre_completo: usuario.nombre_completo || f.nombre_completo,
      dni: usuario.dni || f.dni,
      telefono: usuario.telefono || f.telefono,
      email: usuario.email || f.email,
      fecha_nacimiento: usuario.fecha_nacimiento ? usuario.fecha_nacimiento.slice(0, 10) : f.fecha_nacimiento
    }));
    setUsuarioId(usuario.id);
    setUsuarioDetectado(true);
    setShowResultados(false);
    setBusqueda(usuario.nombre_completo + (usuario.dni ? ` (${usuario.dni})` : ''));
  };

  const handleChange = e => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!form.nombre_completo || !form.dni || !form.grupo_sanguineo) {
      setError('Nombre, DNI y grupo sanguíneo son obligatorios');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const body = usuarioId ? { ...form, usuario_id: usuarioId } : form;
      const res = await fetch(`${API}/donantes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess('Donante registrado correctamente');
        setForm({ nombre_completo: '', dni: '', grupo_sanguineo: '', telefono: '', email: '', fecha_nacimiento: '', fecha_ultima_donacion: '' });
        setUsuarioId(null);
        setUsuarioDetectado(false);
        fetchDonantes();
      } else {
        setError(data.message || 'Error al registrar donante');
      }
    } catch (err) {
      setError('Error al conectar con el servidor');
    }
  };

  return (
    <div className={styles.containerDonantes}>
      <SidebarHemoterapia />
      <div className={styles.mainContent}>
        <div className={styles.formDonante}>
          <h2 className={styles.tituloDonantes}>Registro de Donantes</h2>
          {/* Buscador de usuario */}
          <div style={{position:'relative', marginBottom:16}}>
            <input
              type="text"
              placeholder="Buscar por nombre o DNI..."
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
              autoComplete="off"
              style={{width:'100%',padding:'0.7rem',borderRadius:6,border:'1px solid #ccc',fontSize:'1rem'}}
            />
            {/* Resultados de búsqueda */}
            {showResultados && resultadosBusqueda.length > 0 && (
              <ul style={{background:'#fff',border:'1px solid #ccc',borderRadius:6,marginTop:8,maxHeight:140,overflowY:'auto',listStyle:'none',padding:0,position:'absolute',width:'100%',zIndex:10}}>
                {resultadosBusqueda.map(u => (
                  <li key={u.id} style={{padding:'8px 12px',cursor:'pointer'}} onClick={() => handleSelectUsuario(u)}>
                    {u.nombre_completo} - DNI: {u.dni}
                  </li>
                ))}
              </ul>
            )}
            {showResultados && resultadosBusqueda.length === 0 && !buscando && (
              <ul style={{background:'#fff',border:'1px solid #ccc',borderRadius:6,marginTop:8,listStyle:'none',padding:0,position:'absolute',width:'100%',zIndex:10}}>
                <li style={{color:'#888',padding:'8px 12px'}}>No se encontraron usuarios.</li>
              </ul>
            )}
          </div>
          {/* Fin buscador */}
          <form onSubmit={handleSubmit}>
            <label>Nombre completo:
              <input type="text" name="nombre_completo" value={form.nombre_completo} onChange={handleChange} required autoComplete="off" />
            </label>
            <label>DNI:
              <input type="text" name="dni" value={form.dni} onChange={handleChange} required autoComplete="off" />
            </label>
            <label>Grupo sanguíneo:
              <select name="grupo_sanguineo" value={form.grupo_sanguineo} onChange={handleChange} required>
                <option value="">Seleccionar</option>
                {grupos.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </label>
            <label>Teléfono:
              <input type="text" name="telefono" value={form.telefono} onChange={handleChange} />
            </label>
            <label>Email:
              <input type="email" name="email" value={form.email} onChange={handleChange} />
            </label>
            <label>Fecha de nacimiento:
              <input type="date" name="fecha_nacimiento" value={form.fecha_nacimiento} onChange={handleChange} />
            </label>
            <label>Fecha última donación:
              <input type="date" name="fecha_ultima_donacion" value={form.fecha_ultima_donacion} onChange={handleChange} />
            </label>
            {usuarioDetectado && <div style={{color:'#388e3c', marginBottom:8}}>Usuario encontrado y autocompletado</div>}
            {error && <div style={{color:'#d32f2f', marginBottom:8}}>{error}</div>}
            {success && <div style={{color:'#388e3c', marginBottom:8}}>{success}</div>}
            <button type="submit">Registrar donante</button>
          </form>
        </div>
        <div className={styles.listadoDonantes}>
          <h3 style={{color:'#6a5acd', marginBottom:12}}>Listado de Donantes</h3>
          {loading ? (
            <p>Cargando donantes...</p>
          ) : donantes.length === 0 ? (
            <p style={{color:'#888'}}>No hay donantes registrados.</p>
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
                  {donantes.map(d => (
                    <tr key={d.id}>
                      <td>{d.nombre_completo}</td>
                      <td>{d.dni}</td>
                      <td>{d.grupo_sanguineo}</td>
                      <td>{d.telefono}</td>
                      <td>{d.email}</td>
                      <td>{d.fecha_nacimiento}</td>
                      <td>{d.fecha_ultima_donacion}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DonantesHemoterapia; 
